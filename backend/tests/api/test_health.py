from fastapi.testclient import TestClient

from app.main import app


def test_health_contract(monkeypatch):
    class Providers:
        async def health(self):
            return True

    import app.api.v1.endpoints.health as health_module

    monkeypatch.setattr(health_module, "comfyui_client", Providers())
    monkeypatch.setattr(health_module, "ollama_client", Providers())

    response = TestClient(app).get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"
