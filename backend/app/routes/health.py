from fastapi import APIRouter
from app.config import get_settings

router = APIRouter()

@router.get("/health")
def health_check():
    settings = get_settings()
    return {
        "status": "ok",
        "app":    settings.APP_NAME,
        "kafka":  settings.KAFKA_BOOTSTRAP_SERVERS,
        "topic":  settings.KAFKA_TOPIC,
    }