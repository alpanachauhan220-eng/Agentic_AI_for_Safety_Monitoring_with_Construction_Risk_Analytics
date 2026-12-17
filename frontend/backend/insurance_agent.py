
# BuildSafe AI - Insurance Agent

# 1. Classify incident severity
def classify_severity(incident):

    severity = str(
        incident.get("severity", "")
    ).strip()

    if severity:
        return severity

    injury_level = str(
        incident.get("injury_level", "")
    ).strip().lower()

    if injury_level == "minor":
        return "Low"

    elif injury_level == "moderate":
        return "Medium"

    elif injury_level == "severe":
        return "High"

    else:
        return "Needs review"
# 2. Calculate total financial exposure
def calc_exposure(incident):

    medical_expenses = float(
        incident.get("medical_expenses") or 0
    )

    property_damage = float(
        incident.get("property_damage") or 0
    )

    return medical_expenses + property_damage


# 3. Generate insurance report
def generate_report(incident, verification_required=True):

    report = {
        "incident_id": incident.get("id"),
        "event_id": incident.get("event_id"),
        "incident_type": incident.get("incident_type"),
        "severity": classify_severity(incident),
        "exposure": calc_exposure(incident),
        "evidence": incident.get("evidence"),
        "verification_required": verification_required
    }

    return report
