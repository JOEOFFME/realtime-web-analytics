from pydantic import BaseModel
from typing import Optional
from enum import Enum

class EventType(str, Enum):
    page_view     = "page_view"
    product_view  = "product_view"
    add_to_cart   = "add_to_cart"
    login_attempt = "login_attempt"
    purchase      = "purchase"
    error         = "error"

class EventInput(BaseModel):
    event_type: EventType
    page:       str
    user_id:    str
    session_id: str
    product_id: Optional[str]   = None
    category:   Optional[str]   = None
    price:      Optional[float] = None
    device:     str             = "unknown"