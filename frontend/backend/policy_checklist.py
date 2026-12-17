
# BuildSure AI - Policy Checklist

POLICIES = [
    {
        "rule_id": "RULE001",
        "rule_name": "Helmet Compliance",
        "event_type": "Missing Helmet",
        "requirement": "Helmet is required in designated work zones.",
        "description": "Workers must wear approved safety helmets.",
        "applicable_zone": "Designated Work Zones",
        "severity": "High"
    },
    {
        "rule_id": "RULE002",
        "rule_name": "Safety Vest Compliance",
        "event_type": "Missing Safety Vest",
        "requirement": "Safety vest is required in designated work zones.",
        "description": "Workers must wear approved high-visibility safety vests.",
        "applicable_zone": "Designated Work Zones",
        "severity": "Medium"
    },
    {
        "rule_id": "RULE003",
        "rule_name": "Face Mask Compliance",
        "event_type": "Missing Mask",
        "requirement": "Protective masks are required in designated areas.",
        "description": "Workers must use appropriate respiratory protection where required.",
        "applicable_zone": "Designated Work Zones",
        "severity": "Medium"
    }
]


# Retrieve all policies
def get_all_policies():
    return POLICIES


# Find policy using Event Type
def find_policy(event_type):
    for policy in POLICIES:
        if policy["event_type"].lower() == event_type.lower():
            return policy

    return None


# Test policy checklist
if __name__ == "__main__":

    print("BUILDSURE AI - POLICY CHECKLIST")

    for policy in get_all_policies():
        print("------------------------------")
        print("Rule ID:", policy["rule_id"])
        print("Rule Name:", policy["rule_name"])
        print("Event Type:", policy["event_type"])
        print("Requirement:", policy["requirement"])

    print("\nTesting Policy Matching:")

    test_event = "Missing Helmet"

    result = find_policy(test_event)

    if result:
        print("Policy Found:", result["rule_id"])
        print("Rule Name:", result["rule_name"])
    else:
        print("No matching policy found. Manual review required.")
