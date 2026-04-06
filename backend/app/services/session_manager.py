# In-memory session store (simple version — no Redis needed for now)
# Tracks active sessions and counts events per session

from datetime import datetime, timezone
from typing import Dict

_sessions: Dict[str, dict] = {}

def register_event(session_id: str, user_id: str) -> None:
    if session_id not in _sessions:
        _sessions[session_id] = {
            "user_id":    user_id,
            "started_at": datetime.now(timezone.utc).isoformat(),
            "event_count": 0,
        }
    _sessions[session_id]["event_count"] += 1

def get_session_info(session_id: str) -> dict | None:
    return _sessions.get(session_id)

def get_all_sessions() -> Dict[str, dict]:
    return _sessions