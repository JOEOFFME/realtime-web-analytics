from datetime import datetime, timezone

def utc_now_iso() -> str:
    """Returns current UTC time as ISO 8601 string."""
    return datetime.now(timezone.utc).isoformat()

def sanitize_string(value: str) -> str:
    """Strips and lowercases a string."""
    return value.strip().lower()