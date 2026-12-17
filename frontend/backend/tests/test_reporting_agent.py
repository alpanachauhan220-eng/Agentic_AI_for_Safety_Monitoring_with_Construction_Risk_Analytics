
import pytest

from reporting_agent import generate_incident_report, create_pdf_report


# Reusable sample incident data
@pytest.fixture
def sample_incident():
    return {
        "id": 101,
        "site": "Skyline Tower",
        "zone": "Zone A",
        "title": "Worker safety violation",
        "description": "Worker was found without a helmet.",
        "worker_id": "W001",
        "event_id": "EVT001",
        "incident_type": "Physical Injury",
        "injury_level": "Moderate",
        "severity": "Medium",
        "status": "Open",
        "incident_date": "2026-12-03",
        "medical_expenses": 5000,
        "property_damage": 2000,
        "evidence": "incident_photo.jpg"
    }


# Reusable sample safety alert
@pytest.fixture
def sample_safety_alert():
    return {
        "id": 1,
        "filename": "safety_image.jpg",
        "zone": "Zone A",
        "safety_status": "HAZARD_DETECTED",
        "recommended_action": "Provide safety helmet",
        "human_review_required": True,
        "review_status": "PENDING",
        "message": "Missing helmet detected.",
        "image_path": "uploads/safety_image.jpg",
        "detections_json": '[{"label": "Person"}]',
        "violations_json": '[{"label": "NO-Hardhat"}]',
        "compliance_results_json": (
            '[{"status": "POLICY_MATCHED_REQUIRES_VERIFICATION"}]'
        )
    }


# Test 1: Report should be generated
def test_report_generation(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report is not None
    assert report["report_title"] == (
        "BuildSafe AI - Incident Summary Report"
    )


# Test 2: Correct incident ID
def test_correct_incident_id(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report["incident"]["incident_id"] == 101


# Test 3: Correct project/site
def test_correct_project(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report["incident"]["site"] == "Skyline Tower"


# Test 4: Correct zone
def test_correct_zone(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report["incident"]["zone"] == "Zone A"


# Test 5: Safety information included
def test_safety_results(sample_incident, sample_safety_alert):
    report = generate_incident_report(
        sample_incident,
        sample_safety_alert
    )

    assert report["safety"]["safety_status"] == "HAZARD_DETECTED"
    assert len(report["safety"]["detections"]) == 1


# Test 6: Compliance information included
def test_compliance_results(sample_incident, sample_safety_alert):
    report = generate_incident_report(
        sample_incident,
        sample_safety_alert
    )

    assert len(report["compliance"]) == 1
    assert report["compliance"][0]["status"] == (
        "POLICY_MATCHED_REQUIRES_VERIFICATION"
    )


# Test 7: Insurance exposure calculation
def test_insurance_exposure(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report["insurance"]["exposure"] == 7000


# Test 8: Report works without safety alert
def test_report_without_safety_alert(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report["safety"] is None
    assert report["incident"]["incident_id"] == 101


# Test 9: Missing incident should raise ValueError
def test_missing_incident():
    with pytest.raises(ValueError, match="Incident data is required"):
        generate_incident_report(None)


# Test 10: Missing incident ID should raise ValueError
def test_missing_incident_id():
    incident = {
        "title": "Worker safety violation"
    }

    with pytest.raises(ValueError, match="Incident ID is missing"):
        generate_incident_report(incident)

# Test 11: PDF report generation
def test_pdf_report_generation(sample_incident, tmp_path):

    report = generate_incident_report(sample_incident)

    pdf_path = tmp_path / "incident_report.pdf"

    result = create_pdf_report(
        report,
        str(pdf_path)
    )

    assert pdf_path.exists()
    assert pdf_path.stat().st_size > 0
    assert result == str(pdf_path)
    
# Test 12: Missing project information should be handled
def test_missing_project_information(sample_incident):
    sample_incident["site"] = None

    report = generate_incident_report(sample_incident)

    assert report["incident"]["site"] is None


# Test 13: Missing zone information should be handled
def test_missing_zone_information(sample_incident):
    sample_incident["zone"] = None

    report = generate_incident_report(sample_incident)

    assert report["incident"]["zone"] is None


# Test 14: Missing compliance information should return empty list
def test_missing_compliance_information(sample_incident):
    report = generate_incident_report(sample_incident)

    assert report["compliance"] == []


# Test 15: Invalid PDF report data should raise ValueError
def test_invalid_pdf_report_data():
    with pytest.raises(ValueError, match="Report data is required"):
        create_pdf_report(None, "invalid_report.pdf")

