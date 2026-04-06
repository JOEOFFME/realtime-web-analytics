from pydantic import BaseModel
from typing import Optional

class EventOutput(BaseModel):
    event_id:   str
    event_time: str
    event_type: str
    user_id:    str
    session_id: str
    page:       str
    product_id: Optional[str]   = None
    category:   Optional[str]   = None
    price:      Optional[float] = None
    device:     str