
# BuildSafe AI - Reporting Agent

import json
from datetime import datetime, timezone

from insurance_agent import generate_report


def get_value(data, key, default=None):
    """Get a value from a dictionary or SQLAlchemy model."""
    if isinstance(data, dict):
        return data.get(key, default)

    return getattr(data, key, default)


def parse_json_data(value):
    """Safely convert stored JSON strings into Python data."""
    if not value:
        return []

    if isinstance(value, (list, dict)):
        return value

    try:
        return json.loads(value)
    except (ValueError, TypeError):
        return []


def generate_incident_report(
    incident,
    safety_alert=None,
    compliance_results=None
):
    """
    Collect incident, safety, compliance and insurance information
    into one combined report.
    """

    if not incident:
        raise ValueError("Incident data is required.")

    incident_id = get_value(incident, "id")

    if incident_id is None:
        raise ValueError("Incident ID is missing.")

    # Incident details
    incident_details = {
        "incident_id": incident_id,
        "site": get_value(incident, "site"),
        "zone": get_value(incident, "zone"),
        "title": get_value(incident, "title"),
        "description": get_value(incident, "description"),
        "worker_id": get_value(incident, "worker_id"),
        "event_id": get_value(incident, "event_id"),
        "incident_type": get_value(incident, "incident_type"),
        "injury_level": get_value(incident, "injury_level"),
        "severity": get_value(incident, "severity"),
        "status": get_value(incident, "status"),
        "incident_date": str(get_value(incident, "incident_date")),
        "evidence": get_value(incident, "evidence")
    }

    # Safety information
    safety_details = None

    if safety_alert is not None:
        safety_details = {
            "alert_id": get_value(safety_alert, "id"),
            "filename": get_value(safety_alert, "filename"),
            "zone": get_value(safety_alert, "zone"),
            "safety_status": get_value(safety_alert, "safety_status"),
            "recommended_action": get_value(
                safety_alert, "recommended_action"
            ),
            "human_review_required": get_value(
                safety_alert, "human_review_required"
            ),
            "review_status": get_value(safety_alert, "review_status"),
            "message": get_value(safety_alert, "message"),
            "image_path": get_value(safety_alert, "image_path"),
            "detections": parse_json_data(
                get_value(safety_alert, "detections_json")
            ),
            "violations": parse_json_data(
                get_value(safety_alert, "violations_json")
            )
        }

        # Use stored compliance results if not supplied separately
        if compliance_results is None:
            compliance_results = parse_json_data(
                get_value(safety_alert, "compliance_results_json")
            )

    # Compliance information
    compliance_details = parse_json_data(compliance_results)

    # Insurance information
    incident_data = {
        "id": incident_id,
        "event_id": get_value(incident, "event_id"),
        "incident_type": get_value(incident, "incident_type"),
        "severity": get_value(incident, "severity"),
        "injury_level": get_value(incident, "injury_level"),
        "medical_expenses": get_value(
            incident, "medical_expenses", 0
        ),
        "property_damage": get_value(
            incident, "property_damage", 0
        ),
        "evidence": get_value(incident, "evidence")
    }

    insurance_details = generate_report(
        incident_data,
        verification_required=True
    )

    # Final combined report
    report = {
        "report_title": "BuildSafe AI - Incident Summary Report",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "incident": incident_details,
        "safety": safety_details,
        "compliance": compliance_details,
        "insurance": insurance_details
    }

    return report


# PDF Report Generation

import os
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle
)


def create_pdf_report(report, output_path):
    """Generate a downloadable PDF incident report."""

    if not report:
        raise ValueError("Report data is required.")

    output_dir = os.path.dirname(output_path)

    if output_dir:
        os.makedirs(output_dir, exist_ok=True)

    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()
    story = []

    story.append(
        Paragraph(
            "BuildSafe AI - Incident Summary Report",
            styles["Title"]
        )
    )

    story.append(Spacer(1, 15))

    story.append(
        Paragraph(
            "Generated At: " +
            escape(str(report.get("generated_at", "N/A"))),
            styles["Normal"]
        )
    )

    story.append(Spacer(1, 15))

    sections = [
        ("Incident Details", report.get("incident", {})),
        ("Safety Details", report.get("safety") or {}),
        ("Compliance Results", report.get("compliance", [])),
        ("Insurance Details", report.get("insurance", {}))
    ]

    for section_name, section_data in sections:

        story.append(
            Paragraph(section_name, styles["Heading2"])
        )

        rows = [["Field", "Details"]]

        if isinstance(section_data, list):

            if not section_data:
                rows.append([
                    "Information",
                    "No linked records available for this incident."
                ])

            else:
                for index, item in enumerate(section_data, start=1):
                    rows.append([
                        f"Result {index}",
                        json.dumps(item, ensure_ascii=False)
                        if isinstance(item, (dict, list))
                        else str(item)
                    ])

        elif isinstance(section_data, dict):

            if not section_data:
                rows.append([
                    "Information",
                    "No linked records available for this incident."
                ])

            else:
                for key, value in section_data.items():

                    if isinstance(value, (dict, list)):
                        value = json.dumps(
                            value,
                            ensure_ascii=False
                        )

                    rows.append([str(key), str(value)])

        else:
            rows.append([
                "Information",
                str(section_data)
            ])

        safe_rows = [
            [
                Paragraph(escape(str(cell)), styles["BodyText"])
                for cell in row
            ]
            for row in rows
        ]

        table = Table(
            safe_rows,
            colWidths=[1.8 * inch, 4.7 * inch]
        )

        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E3A5F")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("PADDING", (0, 0), (-1, -1), 7),
        ]))

        story.append(table)
        story.append(Spacer(1, 15))

    doc.build(story)

    return output_path
