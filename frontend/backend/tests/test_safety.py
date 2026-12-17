
from safetyfile import (
    assess_safety,
    decide_action,
    create_review_alert,
    record_no_finding,
    handle_uncertain_result,
    route_safety_result
)


# Test 1: Potential PPE hazard
def test_assess_safety_with_violation():
    state = {
        "detections": [
            {"class_name": "no-hardhat", "confidence": 0.95}
        ],
        "error": ""
    }

    result = assess_safety(state)

    assert result["safety_assessment"]["status"] == "POTENTIAL_HAZARD"
    assert len(result["safety_assessment"]["violations"]) == 1


# Test 2: No objects detected
def test_assess_safety_no_detections():
    state = {
        "detections": [],
        "error": ""
    }

    result = assess_safety(state)

    assert result["safety_assessment"]["status"] == "UNCERTAIN"


# Test 3: Error handling
def test_assess_safety_with_error():
    state = {
        "detections": [],
        "error": "Image not found"
    }

    result = assess_safety(state)

    assert result["safety_assessment"]["status"] == "ERROR"


# Test 4: Objects detected without violation
def test_assess_safety_without_violation():
    state = {
        "detections": [
            {"class_name": "Person", "confidence": 0.98}
        ],
        "error": ""
    }

    result = assess_safety(state)

    assert result["safety_assessment"]["status"] == "REVIEW"


# Test 5: Decide action for hazard
def test_decide_action_for_hazard():
    state = {
        "safety_assessment": {"status": "POTENTIAL_HAZARD"}
    }

    result = decide_action(state)

    assert result["decision"]["action"] == "ALERT_AND_HUMAN_REVIEW"
    assert result["decision"]["human_review_required"] is True


# Test 6: Create review alert
def test_create_review_alert():
    result = create_review_alert({})

    assert result["decision"]["action"] == "ALERT_AND_HUMAN_REVIEW"
    assert result["decision"]["human_review_required"] is True


# Test 7: Record no finding
def test_record_no_finding():
    result = record_no_finding({})

    assert result["decision"]["action"] == "RECORD_NO_FINDING"
    assert result["decision"]["human_review_required"] is False


# Test 8: Handle uncertain result
def test_handle_uncertain_result():
    result = handle_uncertain_result({})

    assert result["decision"]["action"] == "MANUAL_REVIEW_REQUIRED"
    assert result["decision"]["human_review_required"] is True


# Test 9: Route potential hazard
def test_route_potential_hazard():
    state = {
        "safety_assessment": {"status": "POTENTIAL_HAZARD"}
    }

    assert route_safety_result(state) == "create_review_alert"


# Test 10: Route review status
def test_route_review_status():
    state = {
        "safety_assessment": {"status": "REVIEW"}
    }

    assert route_safety_result(state) == "record_no_finding"


# Test 11: Route uncertain status
def test_route_uncertain_status():
    state = {
        "safety_assessment": {"status": "UNCERTAIN"}
    }

    assert route_safety_result(state) == "handle_uncertain_result"


# Test 12: Route error status
def test_route_error_status():
    state = {
        "safety_assessment": {"status": "ERROR"}
    }

    assert route_safety_result(state) == "handle_uncertain_result"
