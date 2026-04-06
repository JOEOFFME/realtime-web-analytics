import uuid
from datetime import datetime, timezone
from app.models.event_input import EventInput
from app.models.event_output import EventOutput

def enrich_event(event: EventInput) -> EventOutput:
    return EventOutput(
        event_id   = str(uuid.uuid4()),
        event_time = datetime.now(timezone.utc).isoformat(),
        event_type = event.event_type.value,
        user_id    = event.user_id,
        session_id = event.session_id,
        page       = event.page,
        product_id = event.product_id,
        category   = event.category,
        price      = event.price,
        device     = event.device,
    )