
import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_insurance_report_with_valid_incident():
    # Get existing incidents from the database
    response = client.get("/api/incidents")

    assert response.status_code == 200

    incidents = response.json()

    if not incidents:
        pytest.skip("No incident available in the database")

    incident_id = incidents[0]["id"]

    # Generate insurance report
    report_response = client.get(
        f"/api/incidents/{incident_id}/insurance-report"
    )

    assert report_response.status_code == 200

    data = report_response.json()

    assert data["message"] == "Insurance report generated successfully"
    assert "report" in data


def test_insurance_report_with_invalid_incident():
    response = client.get(
        "/api/incidents/999999/insurance-report"
    )

    assert response.status_code == 404

    assert response.json()["detail"] == "Incident not found"
