# Real-Time Web Analytics — SmartShop

An educational real-time e-commerce analytics pipeline: track website events, publish them to **Apache Kafka**, process the stream with **Spark Structured Streaming**, and store aggregations for downstream analytics and dashboards.

## Architecture

![Streaming pipeline architecture](assets/pipeline-architecture.svg)


```text
SmartShop frontend (browser)
          |
          | HTTP POST /track
          v
FastAPI backend / Kafka producer
          |
          v
Kafka topic: web_events (partitioned by session_id)
          |
          v
Spark Structured Streaming (Scala)
          |
          | 1-minute tumbling windows, 2-minute watermark
          v
Parquet: analytics/output/
          |
          v
PostgreSQL / analytics / dashboard integrations
```

The tracked event types documented in the project include `page_view`, `product_view`, `add_to_cart`, `login_attempt`, `purchase`, and `error`. Aggregations include total events, event-type counts, top pages, and product activity.

## Repository map

| Directory | Role |
| --- | --- |
| `frontend/` | SmartShop web frontend |
| `backend/` | FastAPI endpoint and Kafka producer |
| `kafka/` | Broker/topic configuration |
| `spark-streaming/` | Spark streaming transformations |
| `analytics/` | Aggregates and stream outputs |
| `storage/` | PostgreSQL and other storage assets |
| `dashboard/` | Visualization |
| `ml/` | Machine-learning experiments |
| `scripts/` | Setup and launch helpers |
| `docs/` | Architecture, reports, and handoff documentation |

## Getting started

**Prerequisites:** Docker with Compose, plus the language runtimes needed by the component you wish to run (Python for the backend, Spark/Scala for streaming).

Start the infrastructure defined in the root Compose file:

```bash
docker compose up -d
docker compose ps
```

This Compose file currently defines **Zookeeper, Kafka, and PostgreSQL only**; it does **not** start the frontend, FastAPI, Spark application, or dashboard automatically. Follow the component instructions under `backend/`, `spark-streaming/`, and `scripts/` to launch those separately. The documented FastAPI event endpoint is `POST /track` and its health endpoint is `GET /health`.

The root Compose file exposes Kafka on port 9092 and PostgreSQL on port 5432. Its example PostgreSQL credentials are for **local development only**; change them before any deployment outside an isolated environment.

## Streaming design

Project handoff documentation describes:

- Kafka topic: `web_events`, keyed by `session_id`
- 1-minute tumbling-window aggregations
- A 2-minute watermark for late events
- Parquet output in `analytics/output/`
- A downstream PostgreSQL/dashboard integration stage

For the documented schema and component status, see [the storage handoff guide](docs/guide_for_member4.md).

## Current limitations

This is a multi-component project, not a verified one-command deployment. The repo contains component-level work and handoff documentation; the full end-to-end pipeline has **not been validated as running from a clean checkout** in this review. Start each component separately and verify events reach Kafka, Spark output is produced, and downstream data is available.

## Recommended next improvements

- Add a sample JSON event and a tested smoke-test script.
- Add dashboard screenshots and an architecture image.
- Document one fully tested end-to-end setup, including Java/Spark versions and troubleshooting.
- Replace hard-coded local-only credentials with environment-driven development configuration.
