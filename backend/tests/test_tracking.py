from fastapi.testclient import TestClient
from unittest.mock import patch
from app.main import app

client = TestClient(app)

VALID_PAYLOAD = {
    "event_type": "add_to_cart",
    "page": "/products",
    "user_id": "user_001",
    "session_id": "sess_123",
    "product_id": "P001",
    "category": "electronics",
    "price": 89.99,
    "device": "desktop"
}

def test_track_event_success():
    with patch("app.routes.tracking.publish_event", return_value=True):
        response = client.post("/track", json=VALID_PAYLOAD)
        assert response.status_code == 202
        data = response.json()
        assert data["event_type"] == "add_to_cart"
        assert "event_id" in data
        assert "event_time" in data

def test_track_event_kafka_failure():
    with patch("app.routes.tracking.publish_event", return_value=False):
        response = client.post("/track", json=VALID_PAYLOAD)
        assert response.status_code == 503

def test_track_invalid_event_type():
    bad_payload = {**VALID_PAYLOAD, "event_type": "invalid_type"}
    response = client.post("/track", json=bad_payload)
    assert response.status_code == 422