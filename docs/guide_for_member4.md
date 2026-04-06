# Handoff Guide — Member 4 (Storage: PostgreSQL / Parquet)

**Written by:** Member 3 (Spark Streaming)  
**Date:** April 2026  
**Project:** Real-Time Web Analytics  

---

## 1. What This Project Does

SmartShop is a real-time e-commerce analytics pipeline. A user visits a fictional web shop, clicks on products, adds items to their cart, and logs in. Every one of those interactions becomes a JSON event that flows through the following pipeline:

```
[Browser] → [FastAPI Backend] → [Kafka Topic: web_events]
                                          ↓
                              [Spark Structured Streaming]
                                          ↓
                         [Parquet files in analytics/output/]
                                          ↓
                              ← YOUR ROLE STARTS HERE →
                         [PostgreSQL / Storage / Dashboard]
```

**Your job (Member 4)** is to pick up the Parquet files that Spark has already written, load them into a PostgreSQL database, and expose the aggregated data so that Member 5 (Dashboard) can visualize it.

---

## 2. Current State — What's Been Done

### ✅ Member 1 — Frontend (`frontend/src/`)
A multi-page HTML/CSS/JS e-commerce site (SmartShop) with:
- **6 pages**: Home, Products, Product Detail, Cart, Login, Purchase Success
- **Event tracking** wired into every user action (page views, add-to-cart, logins, purchases)
- **Tracked event types**: `page_view`, `product_view`, `add_to_cart`, `login_attempt`, `purchase`, `error`
- Events are sent as JSON `POST` requests to `http://localhost:8000/track`

### ✅ Member 2 — Backend (`backend/`)
A FastAPI application that acts as the bridge to Kafka:
- **Endpoint**: `POST /track` — receives user events, validates and enriches them, then publishes to Kafka
- **Endpoint**: `GET /health` — health check
- **Key fix applied**: Uses `kafka-python-ng==2.2.2` (not the abandoned `kafka-python`, which is broken on Python 3.12+)
- **Key fix applied**: `CORSMiddleware` was added so the browser frontend can call the backend cross-origin
- **Kafka topic**: `web_events`, partition key = `session_id`

### ✅ Member 3 — Spark Streaming (`spark-streaming/`)
A Scala/Spark Structured Streaming application that:
- **Reads** the `web_events` Kafka topic continuously
- **Parses** raw JSON bytes into a structured DataFrame using a defined schema
- **Cleans** the stream: casts timestamps, drops nulls, normalizes strings to lowercase
- **Computes 4 aggregations** over 1-minute tumbling windows with a 2-minute watermark:
  1. `events_per_minute` — total event count per window
  2. `event_type_counts` — event count grouped by event type per window
  3. `top_pages` — visit count grouped by page URL per window
  4. `product_activity` — total events and total revenue (`price` when `event_type = purchase`) per product per window
- **Writes** results as Snappy-compressed Parquet files every 10 seconds

---

## 3. Exact Event Schema

Every message on the `web_events` Kafka topic is a JSON object with this structure:

```json
{
  "event_id":   "119d9571-ad8a-4afe-93f6-bebc68b03d06",
  "event_time": "2026-03-24T21:48:37.978406+00:00",
  "event_type": "add_to_cart",
  "user_id":    "user_001",
  "session_id": "sess_123",
  "page":       "/products",
  "product_id": "P001",
  "category":   "electronics",
  "price":      89.99,
  "device":     "desktop"
}
```

| Field | Type | Nullable | Notes |
|---|---|---|---|
| `event_id` | String | No | UUID |
| `event_time` | Timestamp | No | UTC ISO 8601 |
| `event_type` | String | No | One of 6 types below |
| `user_id` | String | No | |
| `session_id` | String | No | Partition key |
| `page` | String | No | Lowercased by Spark |
| `product_id` | String | **Yes** | Null for non-product events |
| `category` | String | **Yes** | Null for non-product events |
| `price` | Double | **Yes** | Null for non-purchase events |
| `device` | String | No | Lowercased by Spark (`desktop`/`mobile`/`tablet`) |

Valid event types: `page_view`, `product_view`, `add_to_cart`, `login_attempt`, `purchase`, `error`

---

## 4. Parquet Output — What Spark Produces

Spark writes to the `analytics/output/` directory at the project root. As of now, files have been confirmed to exist:

```
analytics/
├── output/
│   ├── events_per_minute/          ← Parquet files, one per micro-batch
│   ├── event_type_counts/          ← Parquet files, one per micro-batch
│   ├── top_pages/                  ← Parquet files, one per micro-batch
│   └── product_activity/           ← Parquet files, one per micro-batch
└── checkpoints/                    ← Spark state — DO NOT DELETE
    ├── events_per_minute/
    ├── event_type_counts/
    ├── top_pages/
    └── product_activity/
```

> ⚠️ **Important**: Never delete or move the `analytics/checkpoints/` directory. These are Spark's write-ahead logs. Deleting them forces Spark to reprocess everything from Kafka offset 0.

### Parquet Schemas

**`events_per_minute`**
```
window: { start: Timestamp, end: Timestamp }
event_count: Long
```

**`event_type_counts`**
```
window: { start: Timestamp, end: Timestamp }
event_type: String
count: Long
```

**`top_pages`**
```
window: { start: Timestamp, end: Timestamp }
page: String
visit_count: Long
```

**`product_activity`**
```
window: { start: Timestamp, end: Timestamp }
product_id: String
category: String
total_events: Long
revenue: Double
```

---

## 5. System Dependencies

### System-Level (must be installed)
| Dependency | Version | Purpose |
|---|---|---|
| **Java (JDK)** | 11, 17, or 21 | Required to run Spark via SBT |
| **SBT** | 1.x | Scala build tool — runs the Spark app |
| **Docker** | Any modern | Runs Zookeeper + Kafka broker |
| **Python** | 3.10+ | Runs the FastAPI backend |

> ⚠️ **Java 21 Warning**: If you're on Java 21 (as on this machine), the JVM requires special `--add-opens` flags. These are already configured in `build.sbt` — do not remove them.

### Python Backend (`backend/requirements.txt`)
```
fastapi==0.111.0
uvicorn[standard]==0.29.0
pydantic>=2.12.5
pydantic-settings==2.2.1
kafka-python-ng==2.2.2     ← IMPORTANT: NOT kafka-python (broken on Python 3.12+)
python-dotenv==1.0.1
httpx==0.27.0
pytest==8.2.0
pytest-asyncio==0.23.6
```

### Scala Spark (`spark-streaming/build.sbt`)
```scala
scalaVersion := "2.12.18"

libraryDependencies ++= Seq(
  "org.apache.spark" %% "spark-sql"            % "3.5.0",
  "org.apache.spark" %% "spark-sql-kafka-0-10" % "3.5.0"
)
```

---

## 6. How to Start the Full Stack

You must start services in this order. Each runs in a **separate terminal**.

### Terminal 1 — Kafka Broker
```bash
cd /path/to/realtime-web-analytics
sg docker -c "docker compose up -d"
```
> Uses `sg docker` to run with docker group permissions without sudo. If you are already in the docker group, plain `docker compose up -d` works.

### Terminal 2 — FastAPI Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
You should see: `Uvicorn running on http://127.0.0.1:8000`

### Terminal 3 — Frontend Web Server
```bash
cd frontend/src
python3 -m http.server 3000
```
> ⚠️ **Must be served from `frontend/src/`** (not `frontend/src/pages/`). Then navigate to `http://localhost:3000/pages/index.html`.

### Terminal 4 — Spark Streaming Consumer
```bash
cd spark-streaming
sbt run
```
First run will download ~500MB of dependencies. Subsequent runs are fast.
You should see `MicroBatchExecution: Starting new streaming query` in the logs. **This is the success indicator.**

---

## 7. How to Verify the System is Working

### Step 1 — Check the Backend Health
```bash
curl http://localhost:8000/health
```
**Expected:** `{"status": "ok"}`

### Step 2 — Run the Backend Automated Tests
```bash
cd backend
pytest
```
**Expected output:**
```
collected 4 items
tests/test_health.py .                              [ 25%]
tests/test_tracking.py ...                          [100%]
4 passed
```

### Step 3 — Send a Test Event Manually
```bash
curl -X POST http://localhost:8000/track \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "add_to_cart",
    "page": "/products",
    "user_id": "user_001",
    "session_id": "sess_test",
    "product_id": "P001",
    "category": "electronics",
    "price": 89.99,
    "device": "desktop"
  }'
```
**Expected:** A JSON response containing a generated `event_id` and `event_time`.

### Step 4 — Verify Parquet Files Appear
After sending events and waiting ~10–30 seconds for Spark to process them:
```bash
find analytics/output -name "*.parquet"
```
**Expected:** At least 2 `.snappy.parquet` files per output folder.

### Step 5 — Read a Parquet File (Python)
```python
import pandas as pd
df = pd.read_parquet("analytics/output/events_per_minute/")
print(df)
```

---

## 8. What You Need to Implement (Member 4 — Storage)

Your goal is to read the Parquet files Spark produces and load them into a PostgreSQL database so that the dashboard (Member 5) can query live metrics from SQL.

### 8.1 Add PostgreSQL to Docker Compose

Edit `docker-compose.yml` at the project root to add a PostgreSQL service:

```yaml
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: analytics
      POSTGRES_USER: analytics
      POSTGRES_PASSWORD: analytics
    ports:
      - "5432:5432"
    volumes:
      - ./storage/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
```

### 8.2 Write the Database Schema (`storage/postgres/schema.sql`)

Create tables to match each Parquet output. Here is the recommended schema:

```sql
CREATE TABLE IF NOT EXISTS events_per_minute (
    window_start   TIMESTAMPTZ NOT NULL,
    window_end     TIMESTAMPTZ NOT NULL,
    event_count    BIGINT NOT NULL,
    ingested_at    TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (window_start)
);

CREATE TABLE IF NOT EXISTS event_type_counts (
    window_start   TIMESTAMPTZ NOT NULL,
    window_end     TIMESTAMPTZ NOT NULL,
    event_type     TEXT NOT NULL,
    count          BIGINT NOT NULL,
    ingested_at    TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (window_start, event_type)
);

CREATE TABLE IF NOT EXISTS top_pages (
    window_start   TIMESTAMPTZ NOT NULL,
    window_end     TIMESTAMPTZ NOT NULL,
    page           TEXT NOT NULL,
    visit_count    BIGINT NOT NULL,
    ingested_at    TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (window_start, page)
);

CREATE TABLE IF NOT EXISTS product_activity (
    window_start   TIMESTAMPTZ NOT NULL,
    window_end     TIMESTAMPTZ NOT NULL,
    product_id     TEXT NOT NULL,
    category       TEXT,
    total_events   BIGINT NOT NULL,
    revenue        DOUBLE PRECISION NOT NULL,
    ingested_at    TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (window_start, product_id)
);
```

### 8.3 Write a Parquet-to-PostgreSQL Loader

Create a Python script (e.g., `storage/loader.py`) that watches the Parquet output folders and upserts new data into PostgreSQL. Recommended libraries:
- `pandas` — read Parquet files
- `psycopg2` or `sqlalchemy` — connect to PostgreSQL
- `pyarrow` — required by pandas for `.parquet` support

Example skeleton:
```python
import pandas as pd
import psycopg2
import time
import os

DB_CONFIG = {
    "host": "localhost", "port": 5432,
    "dbname": "analytics", "user": "analytics", "password": "analytics"
}

OUTPUT_FOLDERS = {
    "events_per_minute": "../analytics/output/events_per_minute",
    "event_type_counts": "../analytics/output/event_type_counts",
    "top_pages":         "../analytics/output/top_pages",
    "product_activity":  "../analytics/output/product_activity",
}

while True:
    for table, folder in OUTPUT_FOLDERS.items():
        if os.path.exists(folder):
            df = pd.read_parquet(folder)
            # Flatten the 'window' struct: df['window'].apply(...)
            # Upsert into PostgreSQL using INSERT ... ON CONFLICT DO NOTHING
            pass
    time.sleep(10)
```

### 8.4 Key Notes for Implementation

- **The `window` column in Parquet is a struct**: `{start: Timestamp, end: Timestamp}`. You need to flatten it with pandas before inserting: `df['window_start'] = df['window'].apply(lambda x: x['start'])`.
- **Use `ON CONFLICT DO NOTHING`** (or `ON CONFLICT DO UPDATE`) on your primary keys — Spark re-writes files on each trigger, so you'll process the same data on repeated loads.
- **Polling interval**: Check for new Parquet files every 10–15 seconds to match Spark's trigger interval.
- **Connection string** for SQLAlchemy: `postgresql://analytics:analytics@localhost:5432/analytics`

### 8.5 What Member 5 (Dashboard) Needs from You

Member 5 will query PostgreSQL directly (or through an API). They need these 4 tables populated and continuously updated with the latest window data. Give them a clean SQL view or API endpoint per metric, for example:

```sql
-- Latest events per minute (last 10 windows)
SELECT window_start, window_end, event_count
FROM events_per_minute
ORDER BY window_start DESC
LIMIT 10;

-- Top 5 pages right now
SELECT page, SUM(visit_count) as total_visits
FROM top_pages
WHERE window_start >= NOW() - INTERVAL '10 minutes'
GROUP BY page
ORDER BY total_visits DESC
LIMIT 5;
```

---

## 9. Project File Map

```
realtime-web-analytics/
├── frontend/src/              ← Member 1 (HTML/CSS/JS)
├── backend/                   ← Member 2 (FastAPI + Kafka Producer)  ✅ DONE
├── kafka/                     ← Broker config (Docker)               ✅ DONE
├── spark-streaming/           ← Member 3 (Scala Spark)               ✅ DONE
├── analytics/
│   ├── output/                ← Parquet files (written by Spark)      ✅ PRESENT
│   └── checkpoints/           ← Spark state (DO NOT DELETE)           ✅ PRESENT
├── storage/                   ← Member 4 (YOUR ROLE)                 ❌ EMPTY
│   └── postgres/
│       ├── schema.sql         ← Write your table definitions here
│       └── init.sql           ← Write your bootstrap SQL here
├── dashboard/                 ← Member 5 (Visualization)             ❌ EMPTY
├── docker-compose.yml         ← Add postgres service here
└── docs/
    └── guide_for_member4.md   ← This file
```
