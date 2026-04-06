# Backend — FastAPI + Kafka Producer
> Realtime Web Analytics Project — Member 2 (Ilyass)

---

## Overview

This backend is the entry gate of the entire data pipeline. It receives user events from the frontend, validates and enriches them, then publishes them to a Kafka topic for downstream Spark processing.

---

## Architecture

```
Frontend (HTML/JS)
     ↓  HTTP POST /track
 FastAPI Backend        ← YOU ARE HERE
     ↓  JSON messages
 Kafka Topic: web_events
     ↓  stream
 Spark Structured Streaming
     ↓
 PostgreSQL / Parquet
     ↓
 Dashboard
```

---

## Project Structure

```
backend/
├── app/
│   ├── models/
│   │   ├── event_input.py      ← Pydantic validation of incoming payload
│   │   └── event_output.py     ← Enriched event sent to Kafka
│   ├── routes/
│   │   ├── health.py           ← GET /health
│   │   └── tracking.py         ← POST /track (main endpoint)
│   ├── services/
│   │   ├── event_enricher.py   ← Adds event_id + event_time
│   │   ├── kafka_producer.py   ← Publishes to Kafka
│   │   └── session_manager.py  ← Tracks active sessions
│   ├── utils/
│   │   ├── logger.py
│   │   └── helpers.py
│   ├── config.py               ← Environment settings
│   └── main.py                 ← App entry point
├── tests/
│   ├── test_health.py
│   └── test_tracking.py
├── .env.example
├── pytest.ini
└── requirements.txt
```

---

## Setup & Installation

### Prerequisites
- Python 3.11+
- Docker Desktop (for Kafka)
- Git

### Step 1 — Create virtual environment
```bash
cd realtime-web-analytics/backend
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate
```

### Step 2 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 3 — Configure environment
```bash
cp .env.example .env
# Edit .env if needed (default values work for local Docker setup)
```

### Step 4 — Start Kafka (Docker)
```bash
# From project root
cd ..
docker-compose up -d

# Verify both containers are running
docker-compose ps
```

### Step 5 — Run the API
```bash
cd backend/
uvicorn app.main:app --reload
```

API is now live at: `http://127.0.0.1:8000`

---

## API Endpoints

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/health` | Liveness check + Kafka config | 200 OK |
| POST | `/track` | Receive, enrich, publish event | 202 Accepted |
| GET | `/docs` | Interactive Swagger UI | 200 OK |

---

## Event Schema

### Input (from Frontend)
```json
{
  "event_type": "add_to_cart",
  "page":       "/products",
  "user_id":    "user_001",
  "session_id": "sess_123",
  "product_id": "P001",
  "category":   "electronics",
  "price":      89.99,
  "device":     "desktop"
}
```

### Output (enriched — goes to Kafka)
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

---

## Valid Event Types

| Event Type | Description |
|------------|-------------|
| `page_view` | User navigated to a page |
| `product_view` | User viewed a product detail |
| `add_to_cart` | User added item to cart |
| `login_attempt` | User attempted to log in |
| `purchase` | User completed a purchase |
| `error` | A frontend error occurred |

---

## Running Tests

```bash
pytest tests/ -v
```

Expected output:
```
tests/test_health.py::test_health                      PASSED
tests/test_tracking.py::test_track_event_success       PASSED
tests/test_tracking.py::test_track_event_kafka_failure PASSED
tests/test_tracking.py::test_track_invalid_event_type  PASSED
4 passed in 0.68s
```

---

## Handoff to Member 3 (Spark)

| Parameter | Value |
|-----------|-------|
| Kafka Broker | `localhost:9092` |
| Topic | `web_events` |
| Message format | JSON (UTF-8) |
| Partition key | `session_id` |

Sample event available at: `kafka/sample_events/sample_event.json`
