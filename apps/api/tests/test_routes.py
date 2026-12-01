from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_greeting():
    assert "Startup School Gemma Lab" in client.get("/greeting").json()["message"]
