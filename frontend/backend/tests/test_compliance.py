from compliance_agent import normalize_event_type, evaluate_event


# Test 1: YOLO label normalization
def test_normalize_no_hardhat():
    assert normalize_event_type("no-hardhat") == "Missing Helmet"


# Test 2: Safety vest normalization
def test_normalize_no_safety_vest():
    assert normalize_event_type("no-safety-vest") == "Missing Safety Vest"


# Test 3: Mask normalization
def test_normalize_no_mask():
    assert normalize_event_type("no-mask") == "Missing Mask"


# Test 4: Case-insensitive policy matching
def test_helmet_policy_match():
    event = {
        "event_id": "EVENT001",
        "project_id": "PROJECT001",
        "worker_id": "WORKER001",
        "zone": "Designated Work Zones",
        "event_type": "no-hardhat"
    }

    result = evaluate_event(event)

    assert result["status"] == "POLICY_MATCHED_REQUIRES_VERIFICATION"
    assert result["matched"] is True
    assert result["rule_id"] == "RULE001"
    assert result["severity"] == "High"


# Test 5: Safety vest policy matching
def test_safety_vest_policy_match():
    event = {"event_type": "no-safety-vest"}

    result = evaluate_event(event)

    assert result["matched"] is True
    assert result["rule_id"] == "RULE002"


# Test 6: Mask policy matching
def test_mask_policy_match():
    event = {"event_type": "no-mask"}

    result = evaluate_event(event)

    assert result["matched"] is True
    assert result["rule_id"] == "RULE003"


# Test 7: No matching policy
def test_no_policy_match():
    event = {"event_type": "Fire Hazard"}

    result = evaluate_event(event)

    assert result["status"] == "REQUIRES_REVIEW"
    assert result["matched"] is False
    assert result["rule_id"] is None


# Test 8: Missing event type
def test_missing_event_type():
    event = {"event_id": "EVENT003"}

    result = evaluate_event(event)

    assert result["status"] == "REQUIRES_REVIEW"
    assert result["event_type"] is None
    assert result["review_required"] is True
