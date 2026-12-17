import json
import uuid
import shutil
import pandas as pd
from pathlib import Path
import tempfile
from typing import Optional
from pydantic import BaseModel
from fastapi import FastAPI, Depends, File, Form, UploadFile, HTTPException
from fastapi.responses import FileResponse
from reporting_agent import generate_incident_report, create_pdf_report
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    Text,
    Float,
    ForeignKey
)

from sqlalchemy.orm import (
    declarative_base,
    sessionmaker,
    Session,
    relationship
)

from ultralytics import YOLO
from safetyfile import analyze_safety_image
from compliance_agent import evaluate_event, normalize_event_type
from datetime import datetime, timezone
from insurance_agent import generate_report


# SQLite database file
# Project and model paths
BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "best.pt"
model = YOLO(str(MODEL_PATH))
print("YOLO MODEL CLASSES:", model.names)

DATABASE_URL = f"sqlite:///{BASE_DIR / 'buildsafe.db'}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},

)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


# Database table for construction risks
class Risk(Base):
    __tablename__ = "risks"

    id = Column(Integer, primary_key=True, index=True)
    site = Column(String, nullable=False)
    hazard = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    status = Column(String, nullable=False)
    risk_score = Column(Integer, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    resolved_at = Column(DateTime(timezone=True), nullable=True)
  
  
# Database table for actual safety incidents

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)

    site = Column(String, nullable=True)
    zone = Column(String, nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)

    # Insurance-related fields
    worker_id = Column(String, nullable=True)
    event_id = Column(String, nullable=True)
    incident_type = Column(String, nullable=True)
    injury_level = Column(String, nullable=True)

    medical_expenses = Column(Float, default=0.0)
    property_damage = Column(Float, default=0.0)
    evidence = Column(String, nullable=True)

    severity = Column(String, nullable=True)
    status = Column(String, default="Open")

    incident_date = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    
# Database table for construction projects
class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)

    project_name = Column(String, nullable=False)
    site_location = Column(String, nullable=False)
    project_manager = Column(String, nullable=True)

    start_date = Column(String, nullable=True)
    end_date = Column(String, nullable=True)

    status = Column(String, default="Planning")
    description = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    
# Database model for Workers
class Worker(Base):
    __tablename__ = "workers"

    worker_id = Column(String, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)

    worker_name = Column(String, nullable=False)
    age = Column(Integer, nullable=True)
    contact = Column(String, nullable=True)

    project = relationship("Project")


# Database model for Safety Events
class SafetyEvent(Base):
    __tablename__ = "safety_events"

    event_id = Column(String, primary_key=True, index=True)

    worker_id = Column(
        String,
        ForeignKey("workers.worker_id"),
        nullable=True
    )

    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)

    event_type = Column(String, nullable=False)
    zone = Column(String, nullable=True)
    evidence = Column(String, nullable=True)
    event_timestamp = Column(DateTime, default=datetime.utcnow)

    worker = relationship("Worker")
    project = relationship("Project")



 # Database table for safety alerts
class SafetyAlert(Base):
    __tablename__ = "safety_alerts"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=True)
    zone = Column(String, nullable=True)
    safety_status = Column(String, nullable=False)
    recommended_action = Column(String, nullable=False)
    human_review_required = Column(Boolean, default=True)
    review_status = Column(String, default="PENDING")
    reviewed_at = Column(DateTime, nullable=True)
    message = Column(String, nullable=True)
    image_path = Column(String, nullable=True)
    detections_json = Column(Text, nullable=True)
    violations_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    compliance_results_json = Column(Text, nullable=True)
   
    # Database table for user feedback
class UserFeedback(Base):
    __tablename__ = "user_feedback"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(
        Integer,
        ForeignKey("safety_alerts.id"),
        nullable=False,
        index=True
    )
    feedback_type = Column(String, nullable=False)  # LIKE / DISLIKE
    comment = Column(Text, nullable=True)
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
    
# Risk creation schema
class RiskCreate(BaseModel):
    site: str
    hazard: str
    severity: str
    status: str = "Open"

# Schema for creating safety incidents
class IncidentCreate(BaseModel):
    site: str = ""
    zone: str = ""
    title: str
    description: str = ""

    worker_id: Optional[str] = None
    event_id: Optional[str] = None

    incident_type: str = ""
    injury_level: str = ""

    medical_expenses: float = 0.0
    property_damage: float = 0.0
    evidence: str = ""

    severity: str = "Medium"
    status: str = "Open"

    # Schema for creating construction projects
class ProjectCreate(BaseModel):
    project_name: str
    site_location: str
    project_manager: str = ""
    start_date: str = ""
    end_date: str = ""
    status: str = "Planning"
    description: str = ""
    
    # Schema for user feedback
class FeedbackCreate(BaseModel):
    alert_id: int
    feedback_type: str
    comment: Optional[str] = None

# Database migration for Risk table
from sqlalchemy import inspect, text

Base.metadata.create_all(bind=engine)

with engine.begin() as connection:

    # Migration for Incident table - Insurance Agent
    incident_columns = {
        column["name"]
        for column in inspect(connection).get_columns("incidents")
    }

    new_incident_columns = {
        "worker_id": "VARCHAR",
        "event_id": "VARCHAR",
        "incident_type": "VARCHAR",
        "injury_level": "VARCHAR",
        "medical_expenses": "FLOAT DEFAULT 0.0",
        "property_damage": "FLOAT DEFAULT 0.0",
        "evidence": "VARCHAR",
    }

    for column_name, column_type in new_incident_columns.items():
        if column_name not in incident_columns:
            connection.execute(
                text(
                    f"ALTER TABLE incidents "
                    f"ADD COLUMN {column_name} {column_type}"
                )
            )

    # Migration for Risk table
    columns = {
        column["name"]
        for column in inspect(connection).get_columns("risks")
    }

    if "created_at" not in columns:
        connection.execute(
            text("ALTER TABLE risks ADD COLUMN created_at DATETIME")
        )

    if "resolved_at" not in columns:
        connection.execute(
            text("ALTER TABLE risks ADD COLUMN resolved_at DATETIME")
        )

    # Migration for SafetyAlert table
    alert_columns = {
        column["name"]
        for column in inspect(engine).get_columns("safety_alerts")
    }

    if "zone" not in alert_columns:
        connection.execute(
            text("ALTER TABLE safety_alerts ADD COLUMN zone VARCHAR")
        )
        
    connection.execute(text("""
        UPDATE risks
        SET created_at = CURRENT_TIMESTAMP
        WHERE created_at IS NULL
    """))

    connection.execute(text("""
        UPDATE risks
        SET resolved_at = created_at
        WHERE LOWER(status) = 'resolved'
        AND resolved_at IS NULL
    """))

    # New Compliance Agent migration
    alert_columns = {
        column["name"]
        for column in inspect(engine).get_columns("safety_alerts")
    }

    if "compliance_results_json" not in alert_columns:
        connection.execute(
            text(
                "ALTER TABLE safety_alerts "
                "ADD COLUMN compliance_results_json TEXT"
            )
        )
def calculate_risk_score(severity):
    scores = {
        "Low": 25,
        "Medium": 50,
        "High": 75,
        "Critical": 100,
    }
    return scores.get(severity.strip().title(), 50)


def assess_site_risk(detections):
    labels = [
        item["label"].strip().lower()
        for item in detections
    ]

    violation_labels = {
        "no-hardhat",
        "no-safety-vest",
        "no-vest",
        "no-hardhat-person",
    }

    violations = [
        label for label in labels
        if label in violation_labels
    ]

    if violations:
        return {
            "risk_level": "High",
            "recommendation": (
                "Potential PPE violation detected. "
                "Please verify manually."
            ),
            "violations": violations,
        }

    return {
        "risk_level": "Review Required",
        "recommendation": (
            "Please manually verify hardhat "
            "and safety vest compliance."
        ),
        "violations": [],
    }


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Update existing Safety Alert database table
def update_safety_alert_table():
    from sqlalchemy import inspect, text

    inspector = inspect(engine)

    columns = [
        column["name"]
        for column in inspector.get_columns("safety_alerts")
    ]

    new_columns = {
        "image_path": "VARCHAR",
        "detections_json": "TEXT",
        "violations_json": "TEXT",
        "review_status": "VARCHAR DEFAULT 'PENDING'",
        "reviewed_at": "DATETIME",
    }

    with engine.begin() as connection:
        for column_name, column_type in new_columns.items():
            if column_name not in columns:
                connection.execute(
                    text(
                        f"ALTER TABLE safety_alerts "
                        f"ADD COLUMN {column_name} {column_type}"
                    )
                )


update_safety_alert_table()

# Run database update
update_safety_alert_table()


# Add sample records only when database is empty
def seed_sample_risks():
    db = SessionLocal()
    try:
        if db.query(Risk).count() == 0:
            db.add_all([
                Risk(
                    id=1,
                    site="Skyline Tower",
                    hazard="Missing edge protection",
                    severity="Critical",
                    status="Open",
                ),
                Risk(
                    id=2,
                    site="Riverside Complex",
                    hazard="PPE compliance check required",
                    severity="Medium",
                    status="Under Review",
                ),
            ])
            db.commit()
    finally:
        db.close()

seed_sample_risks()

app = FastAPI(
    title="BuildSafe AI API",
    description="Construction Site Risk Intelligence Backend",
    version="0.1.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/uploads",
    StaticFiles(directory=str(BASE_DIR / "uploads")),
    name="uploads",
)

@app.get("/")
def home():
    return {
        "project": "BuildSafe AI",
        "message": "Backend is running",
        "status": "healthy",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "BuildSafe AI Backend",
    }


@app.get("/api/risks")
def get_risks(db: Session = Depends(get_db)):
    risks = db.query(Risk).order_by(Risk.id).all()

    return [
        {
            "id": risk.id,
            "site": risk.site,
            "hazard": risk.hazard,
            "severity": risk.severity,
            "status": risk.status,
            "risk_score": calculate_risk_score(risk.severity),
            "created_at": risk.created_at,
            "resolved_at": risk.resolved_at,
        }
        for risk in risks
    ]
# API to save user feedback
@app.post("/api/feedback")
def submit_feedback(
    feedback: FeedbackCreate,
    db: Session = Depends(get_db)
):
    alert = db.query(SafetyAlert).filter(
        SafetyAlert.id == feedback.alert_id
    ).first()

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Safety alert not found"
        )

    feedback_type = feedback.feedback_type.strip().upper()

    if feedback_type not in ["LIKE", "DISLIKE"]:
        raise HTTPException(
            status_code=400,
            detail="Feedback type must be LIKE or DISLIKE"
        )

    new_feedback = UserFeedback(
        alert_id=feedback.alert_id,
        feedback_type=feedback_type,
        comment=feedback.comment
    )

    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)

    return {
        "message": "Feedback submitted successfully",
        "feedback_id": new_feedback.id,
        "alert_id": new_feedback.alert_id,
        "feedback_type": new_feedback.feedback_type,
        "comment": new_feedback.comment
    }
    # API to get all user feedback
@app.get("/api/feedback")
def get_all_feedback(db: Session = Depends(get_db)):
    feedback_records = (
        db.query(UserFeedback)
        .order_by(UserFeedback.created_at.desc())
        .all()
    )

    return [
        {
            "id": item.id,
            "alert_id": item.alert_id,
            "feedback_type": item.feedback_type,
            "comment": item.comment,
            "created_at": item.created_at.isoformat()
            if item.created_at else None
        }
        for item in feedback_records
    ]
# Create a new construction project
@app.post("/api/projects")
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db)
):
    new_project = Project(
        project_name=project.project_name,
        site_location=project.site_location,
        project_manager=project.project_manager,
        start_date=project.start_date,
        end_date=project.end_date,
        status=project.status,
        description=project.description
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return {
        "message": "Project created successfully",
        "id": new_project.id,
        "project_name": new_project.project_name,
        "site_location": new_project.site_location,
        "project_manager": new_project.project_manager,
        "start_date": new_project.start_date,
        "end_date": new_project.end_date,
        "status": new_project.status,
        "description": new_project.description
    }


# Get all construction projects
@app.get("/api/projects")
def get_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).order_by(Project.id.desc()).all()

    return [
        {
            "id": project.id,
            "project_name": project.project_name,
            "site_location": project.site_location,
            "project_manager": project.project_manager,
            "start_date": project.start_date,
            "end_date": project.end_date,
            "status": project.status,
            "description": project.description
        }
        for project in projects
    ]

@app.post("/api/incidents")
def create_incident(
    incident: IncidentCreate,
    db: Session = Depends(get_db)
):
    # 1. Automatically select Worker
    if incident.worker_id:
        worker = db.query(Worker).filter(
            Worker.worker_id == incident.worker_id
        ).first()
    else:
        worker = db.query(Worker).order_by(
            Worker.worker_id
        ).first()

    if not worker:
        raise HTTPException(
            status_code=404,
            detail="Worker not found"
        )

    # 2. Automatically select Safety Event linked to Worker
    if incident.event_id:
        safety_event = db.query(SafetyEvent).filter(
            SafetyEvent.event_id == incident.event_id
        ).first()
    else:
        safety_event = db.query(SafetyEvent).filter(
            SafetyEvent.worker_id == worker.worker_id
        ).order_by(
            SafetyEvent.event_timestamp.desc()
        ).first()

    if not safety_event:
        raise HTTPException(
            status_code=404,
            detail="Safety Event not found for this worker"
        )

    # 3. Validate Worker and Safety Event relationship
    if safety_event.worker_id != worker.worker_id:
        raise HTTPException(
            status_code=400,
            detail="Worker ID does not match Safety Event"
        )

    # 4. Create Incident with actual IDs
    new_incident = Incident(
        site=incident.site,
        zone=incident.zone,
        title=incident.title,
        description=incident.description,
        worker_id=worker.worker_id,
        event_id=safety_event.event_id,
        incident_type=incident.incident_type,
        injury_level=incident.injury_level,
        medical_expenses=incident.medical_expenses,
        property_damage=incident.property_damage,
        evidence=incident.evidence,
        severity=incident.severity,
        status=incident.status
    )

    try:
        db.add(new_incident)
        db.commit()
        db.refresh(new_incident)

        return {
            "message": "Incident created successfully",
            "id": new_incident.id,
            "site": new_incident.site,
            "zone": new_incident.zone,
            "title": new_incident.title,
            "worker_id": new_incident.worker_id,
            "event_id": new_incident.event_id,
            "incident_type": new_incident.incident_type,
            "injury_level": new_incident.injury_level,
            "medical_expenses": new_incident.medical_expenses,
            "property_damage": new_incident.property_damage,
            "evidence": new_incident.evidence,
            "severity": new_incident.severity,
            "status": new_incident.status,
            "incident_date": new_incident.incident_date
        }

    except Exception:
        db.rollback()
        raise

@app.post("/api/risks")
def create_risk(
    risk_data: RiskCreate,
    db: Session = Depends(get_db),
):
    new_risk = Risk(
        site=risk_data.site,
        hazard=risk_data.hazard,
        severity=risk_data.severity,
        status=risk_data.status,
        risk_score=calculate_risk_score(risk_data.severity),
    )

    db.add(new_risk)
    db.commit()
    db.refresh(new_risk)

    return {
        "id": new_risk.id,
        "site": new_risk.site,
        "hazard": new_risk.hazard,
        "severity": new_risk.severity,
        "status": new_risk.status,
        "risk_score": new_risk.risk_score,
        "created_at": new_risk.created_at,
         "resolved_at": new_risk.resolved_at,
    }


@app.get("/api/incidents")
def get_incidents(db: Session = Depends(get_db)):
    incidents = (
        db.query(Incident)
        .order_by(Incident.incident_date.desc())
        .all()
    )

    return [
        {
            "id": incident.id,
            "site": incident.site,
            "zone": incident.zone,
            "title": incident.title,
            "description": incident.description,

            # Insurance Agent fields
            "worker_id": incident.worker_id,
            "event_id": incident.event_id,
            "incident_type": incident.incident_type,
            "injury_level": incident.injury_level,
            "medical_expenses": incident.medical_expenses,
            "property_damage": incident.property_damage,
            "evidence": incident.evidence,

            # Incident details
            "severity": incident.severity,
            "status": incident.status,
            "incident_date": incident.incident_date,
        }
        for incident in incidents
    ]
    # Download Incident Summary Report as PDF
@app.get("/api/incidents/{incident_id}/report")
def download_incident_report(
    incident_id: int,
    alert_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    # 1. Get Incident
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    # 2. Get Safety Alert (optional)
    safety_alert = None

    if alert_id is not None:
        safety_alert = db.query(SafetyAlert).filter(
            SafetyAlert.id == alert_id
        ).first()

        if not safety_alert:
            raise HTTPException(
                status_code=404,
                detail="Safety Alert not found"
            )

    # 3. Generate Combined Report
    report = generate_incident_report(
        incident=incident,
        safety_alert=safety_alert
    )

    # 4. Create PDF
    reports_dir = Path(__file__).parent / "reports"
    reports_dir.mkdir(parents=True, exist_ok=True)

    pdf_path = reports_dir / f"incident_report_{incident_id}.pdf"

    create_pdf_report(
        report,
        str(pdf_path)
    )

    # 5. Return PDF for Download
    return FileResponse(
        path=str(pdf_path),
        media_type="application/pdf",
        filename=f"BuildSafe_Incident_Report_{incident_id}.pdf"
    )
@app.get("/api/workers")
def get_workers(db: Session = Depends(get_db)):

    workers = db.query(Worker).all()

    return [
        {
            "worker_id": worker.worker_id,
            "worker_name": worker.worker_name,
            "project_id": worker.project_id
        }
        for worker in workers
    ]
@app.get("/api/safety-events")
def get_safety_events(db: Session = Depends(get_db)):

    events = db.query(SafetyEvent).all()

    return [
        {
            "event_id": event.event_id,
            "worker_id": event.worker_id
        }
        for event in events
    ]
# Zone-wise Risk Analytics
@app.get("/api/analytics/zone-wise")
def get_zone_wise_analytics(db: Session = Depends(get_db)):

    incidents = db.query(Incident).all()

    if not incidents:
        return {
            "message": "No incident records found",
            "zone_analytics": []
        }

    # Convert database records into DataFrame
    data = []

    for incident in incidents:
        data.append({
        
    "zone": incident.zone,
    "severity": incident.severity,
    "worker_id": incident.worker_id
})

    df = pd.DataFrame(data)

    # Remove empty zones and standardize names
    df["zone"] = df["zone"].fillna("").str.strip()
    df = df[df["zone"] != ""]

    # Group incidents zone-wise
    grouped = df.groupby("zone").agg(
        total_incidents=("severity", "count"),
        high_risk=("severity", lambda x: (x == "High").sum()),
        medium_risk=("severity", lambda x: (x == "Medium").sum()),
        low_risk=("severity", lambda x: (x == "Low").sum()),

        worker_count=("worker_id", "nunique")
    ).reset_index()

    # Calculate numeric risk score
    risk_scores = []

    for _, row in grouped.iterrows():
        score = (
            row["high_risk"] * 8 +
            row["medium_risk"] * 4 +
            row["low_risk"] * 2
        )

        if score >= 8:
            risk_level = "High"
        elif score >= 4:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        risk_scores.append({
            "zone": row["zone"],
            "total_incidents": int(row["total_incidents"]),
            "high_risk": int(row["high_risk"]),
            "medium_risk": int(row["medium_risk"]),
            "low_risk": int(row["low_risk"]),
            "risk_score": int(score),
            "risk_level": risk_level,
            "worker_count": int(row["worker_count"]),
            
            
        })

    return {
        "message": "Zone-wise analytics generated successfully",
        "zone_analytics": risk_scores
    }
    
@app.delete("/api/risks/{risk_id}")
def delete_risk(
    risk_id: int,
    db: Session = Depends(get_db),
):
    risk = db.query(Risk).filter(Risk.id == risk_id).first()

    if risk is None:
        raise HTTPException(
            status_code=404,
            detail="Risk not found",
        )

    db.delete(risk)
    db.commit()

    return {
        "message": "Risk deleted successfully",
        "id": risk_id,
    }


@app.put("/api/risks/{risk_id}")
def update_risk_status(
    risk_id: int,
    status: str,
    db: Session = Depends(get_db),
):
    allowed_statuses = [
        "Open",
        "Under Review",
        "In Progress",
        "Resolved"
    ]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status",
        )

    risk = db.query(Risk).filter(
        Risk.id == risk_id
    ).first()

    if risk is None:
        raise HTTPException(
            status_code=404,
            detail="Risk not found",
        )

    old_status = risk.status

    risk.status = status

    if status == "Resolved":
        if old_status != "Resolved":
            risk.resolved_at = datetime.now(timezone.utc)

    else:
        risk.resolved_at = None

    db.commit()
    db.refresh(risk)

    return {
        "id": risk.id,
        "site": risk.site,
        "hazard": risk.hazard,
        "severity": risk.severity,
        "status": risk.status,
        "risk_score": calculate_risk_score(risk.severity),
        "created_at": risk.created_at,
        "resolved_at": risk.resolved_at,
    }

def assess_worker_safety(detections):
    labels = [
        item.get("label", "").strip().lower()
        for item in detections
    ]

    persons = [
        item for item in detections
        if item.get("label", "").strip().lower() == "person"
    ]

    has_helmet = "hardhat" in labels
    no_helmet = "no-hardhat" in labels
    has_vest = "safety vest" in labels
    no_vest = "no-safety vest" in labels

    findings = []

    for index, person in enumerate(persons, start=1):
        if no_helmet:
            helmet_status = "Violation Detected"
        elif has_helmet:
            helmet_status = "Detected - Verify Worker"
        else:
            helmet_status = "Review Required"

        if no_vest:
            vest_status = "Violation Detected"
        elif has_vest:
            vest_status = "Detected - Verify Worker"
        else:
            vest_status = "Review Required"

        if (
            helmet_status == "Violation Detected"
            or vest_status == "Violation Detected"
        ):
            assessment = "Potential Violation"
            message = (
                "Possible PPE violation detected. "
                "Verify the image before confirming."
            )
        elif (
            helmet_status == "Detected - Verify Worker"
            and vest_status == "Detected - Verify Worker"
        ):
            assessment = "Review Required"
            message = (
                "Helmet and vest detected in the image. "
                "Confirm they belong to this worker."
            )
        else:
            assessment = "Review Required"
            message = (
                "PPE compliance could not be confirmed "
                "for this worker."
            )

        findings.append({
            "worker": f"Worker {index}",
            "person_detected": True,
            "helmet_status": helmet_status,
            "vest_status": vest_status,
            "assessment": assessment,
            "message": message
        })

    if not persons:
        findings.append({
            "worker": None,
            "person_detected": False,
            "helmet_status": "Unknown",
            "vest_status": "Unknown",
            "assessment": "Review Required",
            "message": (
                "No person detected. Worker safety "
                "cannot be assessed."
            )
        })

    return findings

@app.get("/api/safety-alerts")
def get_safety_alerts(db: Session = Depends(get_db)):
    alerts = (
        db.query(SafetyAlert)
        .order_by(SafetyAlert.created_at.desc())
        .all()
    )

    return [
        {
            "id": alert.id,
            "filename": alert.filename,
            "image_path": alert.image_path,
            "detections": json.loads(alert.detections_json or "[]"),
            "violations": json.loads(alert.violations_json or "[]"),
            "compliance_results": json.loads(
    alert.compliance_results_json or "[]"
),
            "safety_status": alert.safety_status,
            "recommended_action": alert.recommended_action,
            "human_review_required": alert.human_review_required,
            "review_status": alert.review_status,
            "reviewed_at": alert.reviewed_at,
            "message": alert.message,
            "created_at": alert.created_at,
        }
        for alert in alerts
    ]

@app.put("/api/safety-alerts/{alert_id}/review")
def review_safety_alert(
    alert_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    if status.upper() not in ["APPROVED", "REJECTED"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be APPROVED or REJECTED"
        )

    alert = db.query(SafetyAlert).filter(
        SafetyAlert.id == alert_id
    ).first()

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Safety alert not found"
        )

    alert.review_status = status.upper()
    alert.reviewed_at = datetime.now(timezone.utc)
    alert.human_review_required = False

    db.commit()
    db.refresh(alert)

    return {
        "message": "Safety alert reviewed successfully",
        "alert_id": alert.id,
        "review_status": alert.review_status,
        "reviewed_at": alert.reviewed_at
    }
    
@app.post("/api/detect")
async def detect_hazards(
    file: UploadFile = File(...),
    project_id: str = Form(""),
    worker_id: str = Form(""),
    zone: str = Form("Designated Work Zones"),
    db: Session = Depends(get_db),
):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(
            status_code=400,
            detail="Upload a JPG, PNG, or WEBP image"
        )

    temp_path = None
    saved_image_path = None

    try:
        suffix = Path(file.filename or "image.jpg").suffix.lower()

        if suffix not in [".jpg", ".jpeg", ".png", ".webp"]:
            raise HTTPException(
                status_code=400,
                detail="Unsupported file extension"
            )

        image_bytes = await file.read()

        if not image_bytes:
            raise HTTPException(status_code=400, detail="Empty image")

        if len(image_bytes) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="Image must be 10 MB or smaller"
            )

        # Save uploaded image permanently
        upload_dir = BASE_DIR / "uploads"
        upload_dir.mkdir(parents=True, exist_ok=True)

        unique_filename = f"{uuid.uuid4().hex}{suffix}"
        saved_image_path = upload_dir / unique_filename
        saved_image_path.write_bytes(image_bytes)

        # Create temporary image
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp:
            temp.write(image_bytes)
            temp_path = temp.name

        # YOLO detection
        results = model.predict(
            source=temp_path,
            imgsz=416,
            conf=0.25,
            verbose=False
        )

        result = results[0]

        # LangGraph Safety Agent
        graph_result = analyze_safety_image(temp_path)

        detections = []

        for box in result.boxes:
            class_id = int(box.cls[0].item())

            detections.append({
                "label": result.names[class_id],
                "confidence": round(float(box.conf[0].item()), 3),
                "box": [
                    round(float(v), 2)
                    for v in box.xyxy[0].tolist()
                ]
            })

        safety_findings = assess_worker_safety(detections)
        worker_count = sum(
    1 for item in detections
    if item.get("label", "").strip().lower() == "person"
)

        # Compliance Agent Integration
        compliance_results = []

        violation_labels = {
            "no-hardhat",
            "no-hardhat-person",
            "no-safety-vest",
            "no-safety vest",
            "no-vest",
            "no-mask"
        }

        for detection in detections:
            label = detection.get("label", "").strip().lower()

            if label in violation_labels:
                compliance_event = {
                    "event_id": f"EVENT-{uuid.uuid4().hex[:8]}",
                    "event_type": label,
                    "project_id": project_id,
                    "worker_id": worker_id,
                    "zone": zone,
                    "evidence": f"uploads/{unique_filename}"
                }

                result = evaluate_event(compliance_event)
                compliance_results.append(result)

        print("COMPLIANCE RESULTS:", compliance_results)

        safety_assessment = graph_result.get(
            "safety_assessment", {}
        )
        decision = graph_result.get("decision", {})
        print("SAFETY ASSESSMENT:", graph_result.get("safety_assessment"))

        # Save alert in database
        alert = SafetyAlert(
            filename=file.filename,
            zone=zone,
            image_path=f"uploads/{unique_filename}",
            detections_json=json.dumps(detections),
            violations_json=json.dumps(safety_findings),
            compliance_results_json=json.dumps(compliance_results),
            safety_status=safety_assessment.get("status", "REVIEW"),
            recommended_action=decision.get(
                "action", "SAFETY_REVIEW_REQUIRED"
            ),
            human_review_required=decision.get(
                "human_review_required", True
            ),
            review_status="PENDING",
            message=safety_assessment.get("reason", "")
        )

        db.add(alert)
        db.commit()
        db.refresh(alert)
        
        # Automatically create a Site Risk for potential hazards
        risk_record = None

        if safety_assessment.get("status") == "POTENTIAL_HAZARD":

            violations = safety_assessment.get("violations", [])

            hazard_names = [
                item.get("class_name", "Potential PPE violation")
                for item in violations
            ]

            hazard_title = ", ".join(hazard_names) or "Potential PPE violation"

            risk_record = Risk(
                site="Skyline Tower",
                hazard=hazard_title,
                severity="High",
                status="Under Review",
                risk_score=calculate_risk_score("High")
            )

            db.add(risk_record)
            db.commit()
            db.refresh(risk_record)


        return {
            "alert_id": alert.id,
            "filename": file.filename,
            "image_path": alert.image_path,
            "total_detections": len(detections),
            "worker_count": worker_count,
            "detections": detections,
            "safety_findings": safety_findings,
            "compliance_results": compliance_results,
            "langgraph_result": graph_result
            
            
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()

        if saved_image_path and saved_image_path.exists():
            saved_image_path.unlink()

        raise

    finally:
        if temp_path and Path(temp_path).exists():
            Path(temp_path).unlink()

        await file.close()
        
# Insurance Agent - Generate Incident Report
@app.get("/api/incidents/{incident_id}/insurance-report")
def get_insurance_report(
    incident_id: int,
    db: Session = Depends(get_db)
):
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    # Convert database record into dictionary
    incident_data = {
        "id": incident.id,
        "worker_id": incident.worker_id,
        "event_id": incident.event_id,
        "incident_type": incident.incident_type,
        "injury_level": incident.injury_level,
        "severity": incident.severity,
        "medical_expenses": incident.medical_expenses,
        "property_damage": incident.property_damage,
        "evidence": incident.evidence
    }


    # Generate insurance report
    report = generate_report(
        incident_data,
        verification_required=False
    )

    return {
        "message": "Insurance report generated successfully",
        "report": report
    }
