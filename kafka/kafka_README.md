# Kafka Setup & Configuration
> Realtime Web Analytics Project — Member 2 (Ilyass)

---

## What is Kafka?

Apache Kafka is a distributed message streaming platform. In this project it acts as the central highway between the backend API (Producer) and Spark (Consumer).

```
FastAPI Backend          Kafka Topic           Spark Streaming
(Producer)      →→→    [web_events]    →→→   (Consumer)
drops events             stores them           reads & processes
```

Key properties:
- **Does not lose messages** — even if Spark is temporarily down, messages stay in the topic
- **Extremely fast** — handles millions of events per second
- **Decoupled** — the backend doesn't care what Spark does with the data, it just publishes and moves on

---

## Folder Structure

```
kafka/
├── docker/
│   └── docker-compose.yml    ← Starts Kafka + Zookeeper
├── topics/
│   └── create_topics.sh      ← Creates web_events topic with 3 partitions
└── sample_events/
    └── sample_event.json     ← Schema reference for Spark (Member 3)
```

---

## Prerequisites

- Docker Desktop installed and running
- Port `9092` free (Kafka broker)
- Port `2181` free (Zookeeper)

---

## Starting Kafka

### Option A — Automatic (recommended)

Kafka auto-creates topics on the first published message. Just start Docker:

```bash
# From project root
docker-compose up -d

# Verify both containers are running
docker-compose ps
```

### Option B — Manual topic creation

Use the script to explicitly create the topic with 3 partitions:

```bash
# Start Kafka first
docker-compose up -d

# Then create the topic
bash kafka/topics/create_topics.sh
```

---

## Topic Details

| Property | Value | Reason |
|----------|-------|--------|
| Topic name | `web_events` | All frontend events go here |
| Partitions | `3` | Parallel Spark reading lanes |
| Replication factor | `1` | Single broker (local dev) |
| Retention | Default (7 days) | Events kept for replay |

---

## Useful Commands

### List all topics
```bash
docker exec -it <kafka_container> kafka-topics \
  --bootstrap-server localhost:9092 --list
```

### Inspect the web_events topic
```bash
docker exec -it <kafka_container> kafka-topics \
  --bootstrap-server localhost:9092 \
  --describe --topic web_events
```

### Read messages live (debug)
```bash
docker exec -it <kafka_container> kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic web_events \
  --from-beginning
```

### Stop Kafka
```bash
docker-compose down
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 9092 already in use | Run `docker-compose down` then retry |
| Cannot connect to broker | Make sure Docker Desktop is open and running |
| Topic not found | Run `create_topics.sh` or send one event (auto-create handles it) |
| No messages received | Check FastAPI logs for `Event published` confirmation |

---

## Handoff Info for Member 3 (Chihab)

| Setting | Value |
|---------|-------|
| `kafka.bootstrap.servers` | `localhost:9092` |
| `subscribe` topic | `web_events` |
| `startingOffsets` | `earliest` (replay all) or `latest` (live only) |
| `failOnDataLoss` | `false` (for development) |

Full schema and Scala code are in `guide_for_chihab.docx`.
