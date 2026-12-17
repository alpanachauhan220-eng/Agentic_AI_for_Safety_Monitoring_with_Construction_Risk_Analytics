
# BuildSafe AI - Compliance Agent

from datetime import datetime, timezone
from policy_checklist import find_policy


def normalize_event_type(event_type):
    """Convert YOLO detection labels into standard event types."""

    event_type = event_type.lower().strip().replace("_", "-")

    event_mapping = {
        "no-hardhat": "Missing Helmet",
        "missing helmet": "Missing Helmet",
        "no-helmet": "Missing Helmet",
        "no-hardhat-person": "Missing Helmet",

        "no-safety-vest": "Missing Safety Vest",
        "no-safety vest": "Missing Safety Vest",
        "no-vest": "Missing Safety Vest",
        "missing safety vest": "Missing Safety Vest",

        "no-mask": "Missing Mask",
        "missing mask": "Missing Mask"
    }

    return event_mapping.get(event_type, event_type)


def evaluate_event(event):

    event_timestamp = datetime.now(timezone.utc).isoformat()

    raw_event_type = (
        event.get("event_type")
        or event.get("label")
        or event.get("class_name")
        or ""
    )

    # Case 1: Event type is missing
    if not raw_event_type:
        return {
            "event_id": event.get("event_id"),
            "timestamp": event_timestamp,
            "project_id": event.get("project_id"),
            "worker_id": event.get("worker_id"),
            "zone": event.get("zone"),
            "event_type": None,
            "status": "REQUIRES_REVIEW",
            "matched": False,
            "rule_id": None,
            "rule_name": None,
            "evidence": event.get("evidence") or event.get("image_path"),
            "message": "Event type is missing.",
            "review_required": True
        }

    event_type = normalize_event_type(raw_event_type)

    policy = find_policy(event_type)

    # Case 2: Policy matched
    if policy:
        return {
            "event_id": event.get("event_id"),
            "timestamp": event_timestamp,
            "project_id": event.get("project_id"),
            "worker_id": event.get("worker_id"),
            "zone": event.get("zone"),
            "event_type": event_type,
            "status": "POLICY_MATCHED_REQUIRES_VERIFICATION",
            "matched": True,
            "rule_id": policy["rule_id"],
            "rule_name": policy["rule_name"],
            "requirement": policy["requirement"],
            "description": policy["description"],
            "severity": policy["severity"],
            "evidence": event.get("evidence") or event.get("image_path"),
            "message": "Matching policy found. Human verification is required.",
            "review_required": True
        }

    # Case 3: No policy matched
    return {
        "event_id": event.get("event_id"),
        "timestamp": event_timestamp,
        "project_id": event.get("project_id"),
        "worker_id": event.get("worker_id"),
        "zone": event.get("zone"),
        "event_type": event_type,
        "status": "REQUIRES_REVIEW",
        "matched": False,
        "rule_id": None,
        "rule_name": None,
        "evidence": event.get("evidence") or event.get("image_path"),
        "message": f"No matching policy found for event: {event_type}",
        "review_required": True
    }


# Test Cases
if __name__ == "__main__":

    print("\n===== TEST CASE 1: POLICY MATCH =====")

    test_event_1 = {
        "event_id": "EVENT001",
        "project_id": "PROJECT001",
        "worker_id": "WORKER001",
        "zone": "Designated Work Zones",
        "event_type": "no-hardhat",
        "image_path": "uploads/test_image.jpg"
    }

    result_1 = evaluate_event(test_event_1)
    print(result_1)

    print("\n===== TEST CASE 2: NO POLICY MATCH =====")

    test_event_2 = {
        "event_id": "EVENT002",
        "project_id": "PROJECT001",
        "worker_id": "WORKER002",
        "zone": "Designated Work Zones",
        "event_type": "Fire Hazard",
        "image_path": "uploads/fire_image.jpg"
    }

    result_2 = evaluate_event(test_event_2)
    print(result_2)

    print("\n===== TEST CASE 3: MISSING EVENT TYPE =====")

    test_event_3 = {
        "event_id": "EVENT003",
        "project_id": "PROJECT001",
        "worker_id": "WORKER003",
        "zone": "Designated Work Zones",
        "image_path": "uploads/unknown_image.jpg"
    }

    result_3 = evaluate_event(test_event_3)
    print(result_3)
