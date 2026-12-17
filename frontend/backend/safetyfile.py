
from pathlib import Path
from typing import TypedDict, Any

from ultralytics import YOLO
from langgraph.graph import StateGraph, START, END


# Project paths
BASE_DIR = Path(__file__).resolve().parent

# Update this path if best.pt is stored elsewhere.

MODEL_PATH = BASE_DIR / "models" / "best.pt"


# Load the trained YOLO model
model = YOLO(str(MODEL_PATH))


# Shared state used by all graph nodes
class SafetyState(TypedDict):
    image_path: str
    detections: list[dict[str, Any]]
    safety_assessment: dict[str, Any]
    decision: dict[str, Any]
    error: str


# Node 1: Detect objects
def detect_objects(state: SafetyState) -> dict:
    image_path = Path(state["image_path"])

    if not image_path.is_file():
        return {
            "detections": [],
            "error": f"Image not found: {image_path}",
        }

    results = model.predict(
        source=str(image_path),
        conf=0.25,
        verbose=False,
    )

    detections = []
    for result in results:
        for box in result.boxes:
            class_id = int(box.cls[0].item())
            confidence = float(box.conf[0].item())

            detections.append({
                "class_name": model.names[class_id],
                "confidence": round(confidence, 4),
                "bbox": [
                    round(float(v), 2)
                    for v in box.xyxy[0].tolist()
                ],
            })

    return {"detections": detections, "error": ""}


# Node 2: Assess safety
def assess_safety(state: SafetyState) -> dict:
    detections = state["detections"]

    violation_labels = {
        "no-hardhat",
        "no-mask",
        "no-safety vest",
        "no-safety-vest",
    }

    violations = [
        item for item in detections
        if item["class_name"].lower() in violation_labels
    ]

    if state["error"]:
        status = "ERROR"
        reason = state["error"]
    elif not detections:
        status = "UNCERTAIN"
        reason = (
            "No objects detected. This does not prove "
            "the image is hazard-free."
        )
    elif violations:
        status = "POTENTIAL_HAZARD"
        reason = "Possible PPE violations detected."
    else:
        status = "REVIEW"
        reason = (
            "Objects detected, but absence of a detected "
            "violation does not confirm site safety."
        )

    return {
        "safety_assessment": {
            "status": status,
            "violations": violations,
            "reason": reason,
        }
    }


# Node 3: Decide action
def decide_action(state: SafetyState) -> dict:
    status = state["safety_assessment"]["status"]

    if status == "POTENTIAL_HAZARD":
        action = "ALERT_AND_HUMAN_REVIEW"
    elif status in ("UNCERTAIN", "ERROR"):
        action = "MANUAL_REVIEW_REQUIRED"
    else:
        action = "SAFETY_REVIEW_REQUIRED"

    return {
        "decision": {
            "action": action,
            "human_review_required": True,
        }
    }
    # Action Node 1: Create a review alert
def create_review_alert(state: SafetyState) -> dict:
    return {
        "decision": {
            "action": "ALERT_AND_HUMAN_REVIEW",
            "human_review_required": True,
            "message": "Potential PPE violation detected. Safety officer review required.",
        }
    }
    # Action Node 2: Record no finding
def record_no_finding(state: SafetyState) -> dict:
    return {
        "decision": {
            "action": "RECORD_NO_FINDING",
            "human_review_required": False,
            "message": (
                "No PPE violation detected. "
                "This does not confirm that the site is completely safe."
            ),
        }
    }
    # Action Node 3: Handle uncertain results
def handle_uncertain_result(state: SafetyState) -> dict:
    return {
        "decision": {
            "action": "MANUAL_REVIEW_REQUIRED",
            "human_review_required": True,
            "message": (
                "Detection is uncertain or an error occurred. "
                "Manual safety review is required."
            ),
        }
    }


# Decide which action node should run
def route_safety_result(state: SafetyState) -> str:
    status = state["safety_assessment"]["status"]

    if status == "POTENTIAL_HAZARD":
        return "create_review_alert"
    elif status == "REVIEW":
        return "record_no_finding"
    else:
        return "handle_uncertain_result"


# Build the LangGraph workflow
def build_safety_graph():
    graph = StateGraph(SafetyState)

    graph.add_node("detect_objects", detect_objects)
    graph.add_node("assess_safety", assess_safety)

    graph.add_node("create_review_alert", create_review_alert)
    graph.add_node("record_no_finding", record_no_finding)
    graph.add_node("handle_uncertain_result", handle_uncertain_result)

    graph.add_edge(START, "detect_objects")
    graph.add_edge("detect_objects", "assess_safety")

    graph.add_conditional_edges(
        "assess_safety",
        route_safety_result,
        {
            "create_review_alert": "create_review_alert",
            "record_no_finding": "record_no_finding",
            "handle_uncertain_result": "handle_uncertain_result",
        },
    )

    graph.add_edge("create_review_alert", END)
    graph.add_edge("record_no_finding", END)
    graph.add_edge("handle_uncertain_result", END)

    return graph.compile()

# Run the complete pipeline on an image
safety_graph = build_safety_graph()


def analyze_safety_image(image_path: str) -> dict:
    image = Path(image_path).resolve()

    initial_state: SafetyState = {
        "image_path": str(image),
        "detections": [],
        "safety_assessment": {},
        "decision": {},
        "error": "",
    }

    return safety_graph.invoke(initial_state)


# Test error handling with a missing image
if __name__ == "__main__":
    test_image = BASE_DIR.parent / "test_image.jpg"

    result = analyze_safety_image(str(test_image))
    print(result)
