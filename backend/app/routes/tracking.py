from fastapi import APIRouter, HTTPException
from app.models.event_input import EventInput
from app.models.event_output import EventOutput
from app.services.event_enricher import enrich_event
from app.services.session_manager import register_event
from app.services.kafka_producer import publish_event
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/track", response_model=EventOutput, status_code=202)
def track_event(event: EventInput):
    # 1. Enrich
    enriched = enrich_event(event)

    # 2. Register session
    register_event(event.session_id, event.user_id)

    # 3. Publish to Kafka
    success = publish_event(enriched)
    if not success:
        raise HTTPException(
            status_code=503,
            detail="Event received but could not be published to Kafka."
        )

    return enriched