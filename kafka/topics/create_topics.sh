#!/bin/bash
# Wait for Kafka to be ready
echo "Waiting for Kafka to start..."
sleep 5

# Create the web_events topic
kafka-topics --bootstrap-server localhost:9092 \
  --create \
  --if-not-exists \
  --topic web_events \
  --partitions 3 \
  --replication-factor 1

echo "Topic 'web_events' created successfully."

# Verify
kafka-topics --bootstrap-server localhost:9092 --list