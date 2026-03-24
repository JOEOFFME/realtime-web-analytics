from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.config import get_settings
from app.routes import health, tracking
from app.services.kafka_producer import close_producer
import logging

logging.basicConfig(level=logging.INFO)

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield  # startup done, app is running
    close_producer()  # graceful shutdown

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    lifespan=lifespan,
)

app.include_router(health.router)
app.include_router(tracking.router)