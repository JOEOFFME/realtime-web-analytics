import json
import logging
from kafka import KafkaProducer
from kafka.errors import KafkaError
from app.config import get_settings
from app.models.event_output import EventOutput

logger = logging.getLogger(__name__)

_producer: KafkaProducer | None = None

def get_producer() -> KafkaProducer:
    global _producer
    if _producer is None:
        settings = get_settings()
        _producer = KafkaProducer(
            bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
            value_serializer=lambda v: json.dumps(v).encode("utf-8"),
            retries=settings.KAFKA_RETRIES,
            acks="all",  # wait for all replicas to confirm
        )
        logger.info(f"Kafka producer connected to {settings.KAFKA_BOOTSTRAP_SERVERS}")
    return _producer

def publish_event(event: EventOutput) -> bool:
    settings = get_settings()
    try:
        producer = get_producer()
        producer.send(
            settings.KAFKA_TOPIC,
            value=event.model_dump(),
            key=event.session_id.encode("utf-8"),  # partition by session
        )
        producer.flush()
        logger.info(f"Event published: {event.event_id} → topic '{settings.KAFKA_TOPIC}'")
        return True
    except KafkaError as e:
        logger.error(f"Failed to publish event {event.event_id}: {e}")
        return False

def close_producer() -> None:
    global _producer
    if _producer:
        _producer.close()
        _producer = None
        logger.info("Kafka producer closed")