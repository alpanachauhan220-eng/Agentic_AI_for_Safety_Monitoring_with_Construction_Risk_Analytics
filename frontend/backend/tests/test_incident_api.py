
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_get_all_incidents():
    response = client.get("/api/incidents")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_incident_details():
    response = client.get("/api/incidents")

    assert response.status_code == 200

    incidents = response.json()

    if not incidents:
        return

    incident = incidents[0]

    assert "id" in incident
    assert "site" in incident
    assert "zone" in incident
    assert "title" in incident
    assert "worker_id" in incident
    assert "event_id" in incident
    assert "severity" in incident
    assert "status" in incident


def test_incidents_have_worker_and_event_links():
    response = client.get("/api/incidents")

    assert response.status_code == 200

    incidents = response.json()

    linked_incidents = [
        incident for incident in incidents
        if incident["worker_id"] is not None
        and incident["event_id"] is not None
    ]

    assert len(linked_incidents) > 0

    for incident in linked_incidents:
        assert incident["worker_id"]
        assert incident["event_id"]
