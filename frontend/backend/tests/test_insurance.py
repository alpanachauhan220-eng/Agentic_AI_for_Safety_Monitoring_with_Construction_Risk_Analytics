
from insurance_agent import (
    classify_severity,
    calc_exposure,
    generate_report
)


# Test 1: Severity from incident
def test_classify_existing_severity():
    incident = {"severity": "High"}
    assert classify_severity(incident) == "High"


# Test 2: Minor injury
def test_classify_minor_injury():
    incident = {"injury_level": "minor"}
    assert classify_severity(incident) == "Low"


# Test 3: Moderate injury
def test_classify_moderate_injury():
    incident = {"injury_level": "moderate"}
    assert classify_severity(incident) == "Medium"


# Test 4: Severe injury
def test_classify_severe_injury():
    incident = {"injury_level": "severe"}
    assert classify_severity(incident) == "High"


# Test 5: Unknown injury level
def test_classify_unknown_injury():
    incident = {"injury_level": "unknown"}
    assert classify_severity(incident) == "Needs review"


# Test 6: Calculate financial exposure
def test_calc_exposure():
    incident = {
        "medical_expenses": 5000,
        "property_damage": 2000
    }
    assert calc_exposure(incident) == 7000


# Test 7: Missing expenses
def test_calc_exposure_missing_values():
    incident = {}
    assert calc_exposure(incident) == 0


# Test 8: Generate insurance report
def test_generate_report():
    incident = {
        "id": 1,
        "event_id": "EVT001",
        "incident_type": "Physical Injury",
        "severity": "High",
        "medical_expenses": 5000,
        "property_damage": 2000,
        "evidence": "incident_photo.jpg"
    }

    result = generate_report(incident)

    assert result["incident_id"] == 1
    assert result["event_id"] == "EVT001"
    assert result["severity"] == "High"
    assert result["exposure"] == 7000
    assert result["verification_required"] is True


# Test 9: Verification not required
def test_generate_report_without_verification():
    incident = {
        "id": 2,
        "severity": "Medium",
        "medical_expenses": 1000,
        "property_damage": 500
    }

    result = generate_report(
        incident,
        verification_required=False
    )

    assert result["exposure"] == 1500
    assert result["verification_required"] is False
