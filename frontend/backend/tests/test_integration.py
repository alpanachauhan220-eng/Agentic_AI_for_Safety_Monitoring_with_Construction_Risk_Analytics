
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_safety_alerts_api():
    response = client.get("/api/safety-alerts")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_safety_alert_response_fields():
    response = client.get("/api/safety-alerts")

    assert response.status_code == 200

    alerts = response.json()

    if not alerts:
        return

    alert = alerts[0]

    expected_fields = [
        "id",
        "filename",
        "image_path",
        "detections",
        "violations",
        "compliance_results",
        "safety_status",
        "recommended_action",
        "human_review_required",
        "review_status",
    ]

    for field in expected_fields:
        assert field in alert


def test_safety_compliance_integration_data():
    response = client.get("/api/safety-alerts")

    assert response.status_code == 200

    alerts = response.json()

    for alert in alerts:
        assert isinstance(alert["detections"], list)
        assert isinstance(alert["violations"], list)
        assert isinstance(alert["compliance_results"], list)
