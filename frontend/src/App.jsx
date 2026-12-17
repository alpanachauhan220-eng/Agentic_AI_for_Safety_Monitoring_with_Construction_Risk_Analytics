import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
 Activity, AlertTriangle, Bell, Camera, CheckCircle2, ChevronDown,
 FileBarChart, ClipboardCheck, CloudSun, FileText, Gauge, HardHat, LayoutDashboard,
 LogOut, Plus, Search, ShieldCheck, SlidersHorizontal, TrendingUp,
 Users, Wrench, X, MapPin, CalendarDays, ArrowUpRight,
  ThumbsUp, ThumbsDown, MessageSquare
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

function ProfileSection({ setNotice }) {
  const [name, setName] = useState(
    () => localStorage.getItem("profileName") || "Safety Manager"
  );
  const [email, setEmail] = useState(
    () => localStorage.getItem("profileEmail") || ""
  );
const [username, setUsername] = useState(
  () => localStorage.getItem("profileUsername") || ""
);
  function saveProfile(e) {
    e.preventDefault();

    if (!name.trim()) {
      setNotice("Please enter your full name.");
      return;
    }

    localStorage.setItem("profileName", name.trim());
    localStorage.setItem("profileUsername", username.trim());
    localStorage.setItem("profileEmail", email.trim());

    setNotice("Profile saved successfully!");
  }

  return (
    <section className="profile-page">
      <div className="panel-header">
        <div>
          <h2>My Profile</h2>
          <p>Manage your account information.</p>
        </div>
      </div>

      <form
        className="panel profile-form"
        onSubmit={saveProfile}
      >
        <div className="avatar profile-avatar">
  {(username.trim() || name.trim()).charAt(0).toUpperCase() || "B"}
</div>
<div className="profile-field">
  <label htmlFor="profile-username">Username</label>
  <input
    id="profile-username"
    type="text"
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    placeholder="Enter your username"
    className="profile-input"
    required
  />
</div>
        <div className="profile-field">
          <label htmlFor="profile-name">Full Name</label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="profile-input"
            required
          />
        </div>

        <div className="profile-field">
          <label htmlFor="profile-email">Work Email</label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your work email"
            className="profile-input"
          />
        </div>

        <button className="primary-button" type="submit">
          Save Changes
        </button>
      </form>
    </section>
  );
}

const initialHazards = [
  { id: 1, title: "Missing guardrail on Level 3", site: "Skyline Tower", category: "Fall Protection", severity: "Critical", status: "Open", date: "Oct 14, 2026" },
  { id: 2, title: "Exposed electrical wiring", site: "Riverside Complex", category: "Electrical", severity: "High", status: "In Progress", date: "Oct 13, 2026" },
  { id: 3, title: "Unsecured scaffolding", site: "Skyline Tower", category: "Equipment", severity: "High", status: "Open", date: "Oct 13, 2026" },
  { id: 4, title: "Water accumulation near access", site: "Westfield Plaza", category: "Environmental", severity: "Medium", status: "Open", date: "Oct 12, 2026" },
  { id: 5, title: "Blocked emergency exit", site: "Riverside Complex", category: "Emergency Access", severity: "High", status: "Resolved", date: "Oct 11, 2026" },
];



const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "Projects", icon: ClipboardCheck },
      { label: "Site Risks", icon: AlertTriangle },
      { label: "Incidents", icon: Activity },
      { label: "Compliance", icon: ShieldCheck },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { label: "Insurance", icon: FileText },
      { label: "AI Agents", icon: Gauge },
      { label: "AI Vision", icon: Camera },
      { label: "Risk Workspace", icon: TrendingUp },
      { label: "Reporting Agent", icon: FileBarChart },
    ],
  },
];

// Admin gets a separate navigation group; regular users never see Admin Dashboard.
const adminNavGroups = [
  {
    label: "ADMINISTRATION",
    items: [
      { label: "Admin Dashboard", icon: LayoutDashboard },
      { label: "User Management", icon: Users },
    ],
  },
  ...navGroups,
];

function severityClass(value) {
  return {
    Critical: "severity-critical",
    High: "severity-high",
    Medium: "severity-medium",
    Low: "severity-low",
  }[value] || "severity-low";
}

function statusClass(value) {
  return value === "Resolved"
    ? "status-resolved"
    : value === "In Progress"
    ? "status-progress"
    : "status-open";
}

export default function App() 
{
const userRole = localStorage.getItem("buildsafe_user_role");
const isAdmin = userRole === "admin";
const sidebarGroups = isAdmin ? adminNavGroups : navGroups;

const [hazards, setHazards] = useState(initialHazards);
const notificationItems = hazards
  .filter((hazard) => hazard.status !== "Resolved")
  .filter((hazard, index, self) =>
    index === self.findIndex(
      (item) =>
        item.title === hazard.title &&
        item.site === hazard.site &&
        item.severity === hazard.severity
    )
  );
const [apiStatus, setApiStatus] = useState("Loading backend risks...");
const [selectedImage, setSelectedImage] = useState(null);
const [projectId, setProjectId] = useState("");
const [workerId, setWorkerId] = useState("");
const [zone, setZone] = useState("");

const [workerCount, setWorkerCount] = useState(() => {
  return Number(localStorage.getItem("workerCount")) || 0;
});
// Risk Workspace Filters
const [siteFilter, setSiteFilter] = useState("All");
const [severityFilter, setSeverityFilter] = useState("All");
const [statusFilter, setStatusFilter] = useState("All");
const [incidents, setIncidents] = useState([]);
const [projects, setProjects] = useState([]);
const [projectLoading, setProjectLoading] = useState(true);
const [projectError, setProjectError] = useState("");
const [selectedIncident, setSelectedIncident] = useState(null);
const [insuranceReport, setInsuranceReport] = useState(null);
const [reportLoading, setReportLoading] = useState(false);
const [reportError, setReportError] = useState("");
const [reportIncidentId, setReportIncidentId] = useState("");
const [reportAlertId, setReportAlertId] = useState("");
// User Feedback
const [feedbackRecords, setFeedbackRecords] = useState([]);
const [feedbackLoading, setFeedbackLoading] = useState(false);
const [imageDimensions, setImageDimensions] = useState({
  width: 0,
  height: 0,
});

const totalHazards = hazards.length;

const criticalRisks = hazards.filter(
  (h) => h.severity?.toLowerCase() === "critical"
).length;

const openRisks = hazards.filter(
  (h) => h.status?.toLowerCase() === "open"
).length;

const resolvedRisks = hazards.filter(
  (h) => h.status?.toLowerCase() === "resolved"
).length;
// Feedback Statistics
const totalFeedback = feedbackRecords.length;

const totalLikes = feedbackRecords.filter(
  (item) => item.feedback_type === "LIKE"
).length;

const totalDislikes = feedbackRecords.filter(
  (item) => item.feedback_type === "DISLIKE"
).length;

const totalComments = feedbackRecords.filter(
  (item) => item.comment && item.comment.trim() !== ""
).length;

/// Safe Days Streak - Actual Incident History
const safeDaysStreak = (() => {
  const incidentDates = incidents
    .map((incident) => new Date(incident.incident_date))
    .filter((date) => !isNaN(date.getTime()));

  if (incidentDates.length === 0) return "--";

  const latestIncidentDate = new Date(
    Math.max(...incidentDates.map((date) => date.getTime()))
  );

  const today = new Date();

  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const incidentDayStart = new Date(
    latestIncidentDate.getFullYear(),
    latestIncidentDate.getMonth(),
    latestIncidentDate.getDate()
  );

  return Math.max(
    0,
    Math.floor(
      (todayStart - incidentDayStart) / (1000 * 60 * 60 * 24)
    )
  );
})();
// Overall Safety Index
const safetyIndex =
  totalHazards > 0
    ? Math.round((resolvedRisks / totalHazards) * 100)
    : "--";
    
      // Filtered Risk Data
const filteredRiskData = hazards.filter((risk) => {
  const matchesSite =
    siteFilter === "All" || risk.site === siteFilter;

  const matchesSeverity =
    severityFilter === "All" || risk.severity === severityFilter;

  const matchesStatus =
    statusFilter === "All" || risk.status === statusFilter;

  return matchesSite && matchesSeverity && matchesStatus;
});

 // Last 7 Days Risk Analytics
const trendData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setDate(date.getDate() - (6 - index));

  const dayRisks = filteredRiskData.filter((risk) =>
    risk.createdAt &&
    new Date(risk.createdAt).toDateString() === date.toDateString()
  ).length;

  const dayResolved = filteredRiskData.filter((risk) =>
    risk.resolvedAt &&
    new Date(risk.resolvedAt).toDateString() === date.toDateString()
  ).length;

  return {
    day: date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
    }),
    risks: dayRisks,
    resolved: dayResolved,
  };
});

// Site-wise Risk Analysis
const siteRiskData = Object.values(
  filteredRiskData.reduce((acc, risk) => {
    const siteName = risk.site || "Unknown Site";

    if (!acc[siteName]) {
      acc[siteName] = {
        site: siteName,
        total: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        open: 0,
        resolved: 0,
      };
    }

    acc[siteName].total += 1;

    // Open and Resolved count
    if (risk.status === "Resolved") {
      acc[siteName].resolved += 1;
    } else {
      acc[siteName].open += 1;
    }

    // Severity count
    const severity = risk.severity?.toLowerCase();

    if (severity === "critical") acc[siteName].critical += 1;
    else if (severity === "high") acc[siteName].high += 1;
    else if (severity === "medium") acc[siteName].medium += 1;
    else if (severity === "low") acc[siteName].low += 1;

    return acc;
  }, {})
);
// Risk Priority Data
const riskPriorityData = [...filteredRiskData]
  .filter((risk) => risk.status !== "Resolved")
  .sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0))
  .slice(0, 10);

// Recent Risk Activities
const recentRiskActivities = [...filteredRiskData]
  .filter((risk) => risk.createdAt)
  .sort(
    (a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
  )
  .slice(0, 5);
const [detections, setDetections] = useState([]);
const [safetyFindings, setSafetyFindings] = useState([]);
const [langGraphResult, setLangGraphResult] = useState(null);
const [alertHistory, setAlertHistory] = useState([]);
const [showIncidentForm, setShowIncidentForm] = useState(false);

const [newIncident, setNewIncident] = useState({
  site: "Skyline Tower",
  zone: "Designated Work Zones",
  title: "",
  description: "",
  worker_id: "",
  event_id: "",
  incident_type: "",
  injury_level: "",
  medical_expenses: 0,
  property_damage: 0,
  evidence: "",
  severity: "Medium",
  status: "Open",
});
const [showProjectForm, setShowProjectForm] = useState(false);

const [newProject, setNewProject] = useState({
  project_name: "",
  site_location: "",
  project_manager: "",
  start_date: "",
  end_date: "",
  status: "Planning",
  description: "",
});
const complianceAlerts = alertHistory.filter(
  (alert) =>
    alert.compliance_results &&
    alert.compliance_results.length > 0
);
const complianceEvents = complianceAlerts.flatMap((alert) =>
  alert.compliance_results.map((event) => ({
    ...event,
    alert_id: alert.id,
    review_status: alert.review_status || "PENDING",
  }))
);
const complianceHeatmapData = Object.values(
  complianceEvents.reduce((acc, event) => {
    const zone = event.zone?.trim() || "Missing Zone";
    const review = event.review_status?.toUpperCase() || "PENDING";

    if (!acc[zone]) {
      acc[zone] = {
        zone,
        total: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
      };
    }

    acc[zone].total += 1;

    if (review === "APPROVED") {
      acc[zone].approved += 1;
    } else if (review === "REJECTED") {
      acc[zone].rejected += 1;
    } else {
      acc[zone].pending += 1;
    }

    return acc;
  }, {})
);

const updateStatus = async (id, newStatus) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/risks/${id}?status=${encodeURIComponent(newStatus)}`,
      { method: "PUT" }
    );

    if (!response.ok) {
      throw new Error("Status update failed");
    }

    const updatedRisk = await response.json();

    setHazards((previousHazards) =>
      previousHazards.map((hazard) =>
        hazard.id === id
          ? {
              ...hazard,
              status:
                updatedRisk.status === "Under Review"
                  ? "In Progress"
                  : updatedRisk.status,
            }
          : hazard
      )
    );
  } catch (error) {
    console.error("Status update error:", error);
    alert("Status save nahi hua. Please dobara try karo.");
  }
};

useEffect(() => {
  let cancelled = false;

  // Load Risks
  async function loadRisks() {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/risks"
      );

      if (!response.ok) {
        throw new Error("Failed to load risks");
      }

      const data = await response.json();

      console.log("Detection response:", data);

      const mappedHazards = data.map((risk) => ({
        id: risk.id,
        title: risk.hazard,
        site: risk.site,
        category: "General Safety",
        severity: risk.severity,

        riskScore: risk.risk_score ?? (
          {
            Low: 25,
            Medium: 50,
            High: 75,
            Critical: 100,
          }[risk.severity] ?? 50
        ),

        status:
          risk.status === "Under Review"
            ? "In Progress"
            : risk.status,

        date: risk.created_at
          ? new Date(risk.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "Date unavailable",

        createdAt: risk.created_at,
        resolvedAt: risk.resolved_at,
      }));

      if (!cancelled) {
        setHazards(mappedHazards);
        setApiStatus("Connected to backend API");
      }
    } catch (error) {
      if (!cancelled) {
        setApiStatus("Backend unavailable — showing demo data");
        console.error("Risk API error:", error);
      }
    }
  }

  // Load Safety Alert History
  async function loadAlertHistory() {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/safety-alerts"
      );

      if (!response.ok) {
        throw new Error("Failed to load safety alerts");
      }

      const data = await response.json();
      console.log(
  "ALL COMPLIANCE ZONES:",
  [...new Set(
    data.flatMap(alert =>
      (alert.compliance_results || []).map(
        event => event.zone
      )
    )
  )]
);

// Check actual alert and zone information
console.log("SAMPLE COMPLIANCE ALERT:", data[0]);

console.log(
  "COMPLIANCE RESULTS:",
  data[0]?.compliance_results
);

console.log("Total Safety Alerts:", data.length);
      console.log(
        "Review Status Count:",
        data.reduce((counts, alert) => {
          const status = alert.review_status || "MISSING";
          counts[status] = (counts[status] || 0) + 1;
          return counts;
        }, {})
      );

      console.log(
        "Human Review Required:",
        data.filter(
          (alert) => alert.human_review_required === true
        ).length
      );

      if (!cancelled) {
        setAlertHistory(data);
      }
    } catch (error) {
      console.error("Alert History API error:", error);
    }
  }

  loadRisks();
  loadAlertHistory();

  return () => {
    cancelled = true;
  };
}, []);

// Load Actual Incident History
useEffect(() => {
  async function loadIncidents() {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/incidents"
      );

      if (!response.ok) {
        throw new Error("Failed to load incidents");
      }

      const data = await response.json();
      setIncidents(data);
      

      console.log("Incident history loaded:", data);

    } catch (error) {
      console.error("Incident history error:", error);
    }
  }

  loadIncidents();
}, []);

// Load Actual Project History
useEffect(() => {
  async function loadProjects() {
    try {
      setProjectLoading(true);

      const response = await fetch(
        "http://127.0.0.1:8000/api/projects"
      );

      if (!response.ok) {
        throw new Error("Failed to load projects");
      }

      const data = await response.json();

      setProjects(data);
      setProjectError("");

      console.log("Projects loaded:", data);

    } catch (error) {
      console.error("Projects loading error:", error);
      setProjectError("Failed to load projects.");
    } finally {
      setProjectLoading(false);
    }
  }

  loadProjects();
}, []);

const handleDetect = async () => {
  if (!selectedImage) {
    alert("Please select an image first.");
    return;
  }

  console.count("DETECT API CALLED");

  const formData = new FormData();
  formData.append("file", selectedImage);
  formData.append("project_id", projectId);
  formData.append("worker_id", workerId);
formData.append("zone", zone);

  try {
    const response = await fetch("http://127.0.0.1:8000/api/detect", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Detection failed");
    }

   
const data = await response.json();

setDetections(data.detections || []);
setSafetyFindings(data.safety_findings || []);
setLangGraphResult(data.langgraph_result || null);
setWorkerCount(Number(data.worker_count) || 0);
localStorage.setItem(
  "workerCount",
  String(Number(data.worker_count) || 0)
);
console.log("Detection successful:", data);

  } catch (error) {
    console.error("Detection error:", error);
    alert("AI detection failed. Please check the backend.");
  }
};

const handleComplianceReview = async (alertId, status) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/safety-alerts/${alertId}/review?status=${status}`,
      {
        method: "PUT",
      }
    );

    if (!response.ok) {
      throw new Error("Review update failed");
    }

    const result = await response.json();
    alert(result.message);

    const historyResponse = await fetch(
      "http://127.0.0.1:8000/api/safety-alerts"
    );

    const historyData = await historyResponse.json();
    setAlertHistory(historyData);

  } catch (error) {
    console.error("Review Error:", error);
    alert("Unable to update review status");
  }
};

  const [activePage, setActivePage] = useState(
    isAdmin ? "Admin Dashboard" : "Overview"
  );
  const [managedUsers, setManagedUsers] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("buildsafe_registered_users") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [userSearch, setUserSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [notice, setNotice] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [clearedNotifications, setClearedNotifications] = useState(false);
  const [zoneAnalytics, setZoneAnalytics] = useState([]);
const [zoneAnalyticsLoading, setZoneAnalyticsLoading] = useState(true);

// Require a role from Login.jsx and prevent non-admin access to the admin page.
useEffect(() => {
  if (!userRole) {
    window.location.replace("/login");
    return;
  }

  if (userRole !== "admin" && (activePage === "Admin Dashboard" || activePage === "User Management")) {
    setActivePage("Overview");
  }
}, [userRole, activePage]);


useEffect(() => {
  const fetchZoneAnalytics = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/analytics/zone-wise"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch zone analytics");
      }

      const data = await response.json();

      setZoneAnalytics(data.zone_analytics || []);
      setZoneAnalyticsLoading(false);

    } catch (error) {
      console.error("Zone Analytics Error:", error);
    }
  };

  // Fetch data immediately
  fetchZoneAnalytics();

  // Automatically refresh every 5 seconds
  const intervalId = setInterval(fetchZoneAnalytics, 5000);

  // Cleanup when component unmounts
  return () => clearInterval(intervalId);

}, []);

  const [newHazard, setNewHazard] = useState({
    title: "",
    site: "Skyline Tower",
    category: "General Safety",
    severity: "Medium",
  });

const handleCreateIncident = async () => {
  try {
    if (!newIncident.title.trim()) {
      alert("Please enter incident title");
      return;
    }

    const response = await fetch(
      "http://127.0.0.1:8000/api/incidents",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newIncident),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to create incident");
    }

    await response.json();

    const historyResponse = await fetch(
      "http://127.0.0.1:8000/api/incidents"
    );

    if (!historyResponse.ok) {
      throw new Error("Incident saved, but history refresh failed");
    }

    const historyData = await historyResponse.json();
    setIncidents(historyData);

    alert("Incident created successfully!");

    setShowIncidentForm(false);

    setNewIncident({
      site: "Skyline Tower",
      zone: "Designated Work Zones",
      title: "",
      description: "",
      worker_id: "",
      event_id: "",
      incident_type: "",
      injury_level: "",
      medical_expenses: 0,
      property_damage: 0,
      evidence: "",
      severity: "Medium",
      status: "Open",
    });

  } catch (error) {
    console.error("Incident creation error:", error);
    alert("Unable to create incident. Please check backend.");
  }
};

  const handleViewInsuranceReport = async (incident) => {
  setSelectedIncident(incident);
  setInsuranceReport(null);
  setReportError("");
  setReportLoading(true);

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/incidents/${incident.id}/insurance-report`
    );

    if (!response.ok) {
      throw new Error("Failed to load insurance report");
    }

    const data = await response.json();
    setInsuranceReport(data.report);

  } catch (error) {
    setReportError(error.message);
  } finally {
    setReportLoading(false);
  }
};

const refreshManagedUsers = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("buildsafe_registered_users") || "[]");
    setManagedUsers(Array.isArray(parsed) ? parsed : []);
  } catch {
    setManagedUsers([]);
  }
};

const updateManagedUserStatus = (email, status) => {
  if (!isAdmin) return;
  const updated = managedUsers.map((user) =>
    user.email?.toLowerCase() === email.toLowerCase()
      ? { ...user, status }
      : user
  );
  localStorage.setItem("buildsafe_registered_users", JSON.stringify(updated));
  setManagedUsers(updated);
};

const deleteManagedUser = (email) => {
  if (!isAdmin) return;
  if (!window.confirm(`Delete the account for ${email}?`)) return;
  const updated = managedUsers.filter(
    (user) => user.email?.toLowerCase() !== email.toLowerCase()
  );
  localStorage.setItem("buildsafe_registered_users", JSON.stringify(updated));
  setManagedUsers(updated);
};

const visibleManagedUsers = managedUsers.filter((user) =>
  `${user.name || ""} ${user.email || ""}`.toLowerCase().includes(userSearch.toLowerCase())
);
const activeManagedUsers = managedUsers.filter((user) => user.status !== "Inactive").length;
const inactiveManagedUsers = managedUsers.length - activeManagedUsers;

const openCount = hazards.filter(
  (h) => h.status?.toLowerCase() === "open"
).length;

const criticalCount = hazards.filter(
  (h) =>
    h.severity?.toLowerCase() === "critical" &&
    h.status?.toLowerCase() !== "resolved"
).length;

const resolvedCount = hazards.filter(
  (h) => h.status?.toLowerCase() === "resolved"
).length;

  const filteredHazards = useMemo(() => {
    return hazards.filter((h) => {
      const matchesFilter = filter === "All" || h.status === filter;
      const q = search.toLowerCase();
      const matchesSearch =
        h.title.toLowerCase().includes(q) ||
        h.site.toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [hazards, filter, search]);

  const riskScore = Math.min(
    100,
    Math.round(
      hazards
        .filter((h) => h.status !== "Resolved")
        .reduce((sum, h) => sum + (
          { Critical: 25, High: 18, Medium: 10, Low: 4 }[h.severity] || 4
        ), 0) / Math.max(1, hazards.filter((h) => h.status !== "Resolved").length)
        * 3.2
    )
  );
const addHazard = async (e) => {
  e.preventDefault();

  if (!newHazard.title.trim()) return;

  try {
    const response = await fetch("http://127.0.0.1:8000/api/risks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        site: newHazard.site,
        hazard: newHazard.title,
        severity: newHazard.severity,
        status: "Open",
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to save hazard");
    }

    const savedRisk = await response.json();

    setHazards((prev) => [
      {
        id: savedRisk.id,
        title: savedRisk.hazard,
        site: savedRisk.site,
        category: newHazard.category,
        severity: savedRisk.severity,
        status:
          savedRisk.status === "Under Review"
            ? "In Progress"
            : savedRisk.status,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
      },
      ...prev,
    ]);

    setNewHazard({
      title: "",
      site: "Skyline Tower",
      category: "General Safety",
      severity: "Medium",
    });

    setShowModal(false);
    setActivePage("Site Risks");
    setFilter("All");
    setNotice("Hazard successfully saved to database!");

    setTimeout(() => setNotice(""), 2500);
  } catch (error) {
    console.error("Hazard save error:", error);
    setNotice("Failed to save hazard. Please check the backend.");
  }
};
const handleCreateProject = async (e) => {
  e.preventDefault();

  try {
    setProjectLoading(true);
    setProjectError("");

    const response = await fetch("http://127.0.0.1:8000/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newProject),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to create project");
    }

    const result = await response.json();

    const projectsResponse = await fetch("http://127.0.0.1:8000/api/projects");

    if (!projectsResponse.ok) {
      throw new Error("Project saved, but list refresh failed");
    }

    const projectsData = await projectsResponse.json();
    setProjects(projectsData);

    setNewProject({
      project_name: "",
      site_location: "",
      project_manager: "",
      start_date: "",
      end_date: "",
      status: "Planning",
      description: "",
    });

    setShowProjectForm(false);
    setNotice("Project created successfully!");

    console.log("Project created:", result);

    setTimeout(() => setNotice(""), 2500);
  } catch (error) {
    console.error("Project creation error:", error);
    setNotice(error.message || "Failed to create project.");
  } finally {
    setProjectLoading(false);
  }
};

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={25} /></div>
          <div>
            <div className="brand-name">BuildSafe<span> AI</span></div>
            <div className="brand-subtitle">RISK INTELLIGENCE</div>  
          </div>
        </div>
        <nav className="sidebar-nav">
          {sidebarGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-heading">{group.label}</div>
              {group.items.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className={`nav-link ${activePage === label ? "active" : ""}`}
                  onClick={() => { setActivePage(label); if (label === "User Management" && isAdmin) refreshManagedUsers(); }}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                  {label === "Site Risks" && (
                    <span className="nav-count">{openCount}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="agent-status">
            <div className="agent-status-icon"><Activity size={17} /></div>
            <div>
              <strong>Risk Agent</strong>
              <span><i className="live-dot" /> System ready</span>
            </div>
          </div>
          
<div
  className="profile"
  onClick={() => setActivePage("Profile")}
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActivePage("Profile");
    }
  }}
  style={{ cursor: "pointer" }}
>
  
<div className="avatar">
  {(localStorage.getItem("profileUsername") ||
    localStorage.getItem("profileName") ||
    "BuildSafe")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase()}
</div>
<div className="profile-copy">
  <strong>
    {localStorage.getItem("profileUsername") ||
      localStorage.getItem("profileName") ||
      "Safety Manager"}
  </strong>
  <span>{isAdmin ? "System Administrator" : "Project User"}</span>
</div>
<ChevronDown size={16} />
</div>

        </div>

      <div className="sidebar-signout">
<button
  onClick={() => {
    localStorage.removeItem("profileUsername");
    localStorage.removeItem("profileName");
    localStorage.removeItem("profileEmail");
    localStorage.removeItem("buildsafe_user_role");

    window.location.href = "/login";
  }}
>
  <LogOut size={18} />
  <span>Sign Out</span>
</button>
</div>


</aside>

<main className="main-area">
  <header className="topbar">
    <div className="breadcrumbs">
      <span>Workspace</span>
      <span className="crumb-slash">/</span>
      <strong>{activePage}</strong>
    </div>

    <div className="topbar-actions">
      <div className="system-pill">
        <i className="live-dot" /> All systems operational
      </div>

      <div className="notification-wrapper">
        <button
          className="icon-button"
          aria-label="Notifications"
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <Bell size={19} />
          <i className="notification-dot" />
        </button>

        {showNotifications && (
          <div className="notification-panel">
            <div className="notification-header">
              <strong>Notifications</strong>
              <button onClick={() => setShowNotifications(false)}>
                ×
              </button>
            </div>

            <div className="notification-section">
              <div className="notification-section-title">
                <strong>Safety Alerts ({notificationItems.length})</strong>

                {notificationItems.length > 0 && (
                  <button
                    className="clear-notifications-btn"
                    onClick={() => setClearedNotifications(true)}
                  >
                    Clear All
                  </button>
                )}
              </div>

              {notificationItems.length > 0 ? (
                notificationItems.map((hazard) => (
                  <div
                    key={hazard.id}
                    className="notification-card"
                  >
                    <div className="notification-card-top">
                      <strong>{hazard.title}</strong>
                      <span
                        className={`severity-tag ${hazard.severity.toLowerCase()}`}
                      >
                        {hazard.severity}
                      </span>
                    </div>

                    <p>Site: {hazard.site}</p>

                    <div className="notification-card-bottom">
                      <span>{hazard.category}</span>
                      <span>{hazard.status}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-notification">
                  No active notifications.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="top-avatar">
        {(localStorage.getItem("profileUsername") ||
          localStorage.getItem("profileName") ||
          "BuildSafe")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map(word => word[0])
          .join("")
          .toUpperCase()}
      </div>
    </div>
  </header>

  <div className="page-content">
    <section className="welcome-row">
      <div>
        <div className="eyebrow">
          <span className="eyebrow-line" />
          CONSTRUCTION SAFETY INTELLIGENCE
        </div>

        <h1>
          {activePage === "Overview" ? "Safety Overview" : activePage}
        </h1>

        <p>
          {activePage === "Overview"
            ? "Monitor site conditions, identify emerging risks, and keep every project safer."
            : `Monitor and manage your construction ${activePage.toLowerCase()} in one place.`}
        </p>
      </div>

            
          {activePage === "Site Risks" && (
  <button
    className="primary-button"
    onClick={() => setShowModal(true)}
  >
    <Plus size={18} /> Report Hazard
  </button>
)}
</section>
{activePage === "Profile" && (
  <section className="profile-page">
    <div className="panel-header">
      <div>
        <h2>My Profile</h2>
        <p>Manage your account information.</p>
      </div>
    </div>

  <div className="panel" style={{ padding: "24px", maxWidth: "650px" }}>
  <div className="avatar" style={{ marginBottom: "20px" }}>
    {(localStorage.getItem("profileUsername") ||
      localStorage.getItem("profileName") ||
      "BuildSafe").trim().charAt(0).toUpperCase()}
  </div>

      <label htmlFor="profile-name">Full Name</label>
      <input
        id="profile-name"
        type="text"
        defaultValue="Safety Manager"
        className="profile-input"
      />

      <label htmlFor="profile-email">Work Email</label>
      <input
        id="profile-email"
        type="email"
        defaultValue=""
        placeholder="Enter your work email"
        className="profile-input"
      />

    
<button
  type="button"
  className="primary-button"
  onClick={() => {
    const name = document.getElementById("profile-name")?.value?.trim();
    const email = document.getElementById("profile-email")?.value?.trim();

    if (!name) {
      setNotice("Please enter your full name.");
      return;
    }

    localStorage.setItem("profileName", name);
    localStorage.setItem("profileEmail", email || "");
    setNotice("Profile saved successfully!");
  }}
>
  Save Changes
</button>
    </div>
  </section>
)}


<section className="context-strip">
  <div className="context-item">
    <MapPin size={16} /> All construction sites <ChevronDown size={14} />
  </div>

  <div className="context-item">
    <CalendarDays size={16} /> Last 7 days <ChevronDown size={14} />
  </div>

  <div className="context-updated">
    <span className="live-dot" />
    {apiStatus === "Connected to backend API"
      ? "Backend connected · Live API data"
      : apiStatus}
  </div>
</section>

{/* Overview cards: only show on Overview */}
{activePage === "Overview" && (
  <section className="metrics-grid">
    <MetricCard
  title="Overall Safety Index"
  value={safetyIndex === "--" ? "--" : `${safetyIndex}%`}
  detail="Hazard resolution percentage"
  icon={ShieldCheck}
  tone="green"
  trend={`${resolvedRisks} of ${totalHazards} hazards resolved`}
/>

    <MetricCard
      title="Active Safety Alerts"
      value={String(openCount).padStart(2, "0")}
      detail="Pending safety alerts"
      icon={AlertTriangle}
      tone="orange"
      trend={`${criticalCount} critical risks`}
    />

<MetricCard
  title="Workers Detected"
  value={workerCount}
  detail="Persons detected in the latest image"
  icon={Users}
  tone="blue"
  trend="Based on latest AI image detection"
/>

<MetricCard
  title="Safe Days Streak"
  value={safeDaysStreak === "--" ? "--" : `${safeDaysStreak} Days`}
  detail="Days since the latest recorded risk"
  icon={CalendarDays}
  tone="purple"
  trend="Calculated from risk history"
/>

  </section>
)}

{/* Risk Workspace Dashboard */}
{activePage === "Risk Workspace" && (
  <>
  {/* Risk Workspace Filters */}
<section className="panel" style={{ marginBottom: "20px", padding: "20px" }}>
  <div className="panel-header">
    <div>
      <h3>Risk Filters</h3>
      <p>Filter risks by site, severity and status</p>
    </div>
  </div>

  <div style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px"
  }}>
    <div>
      <label>Site</label>
      <select
        value={siteFilter}
        onChange={(e) => setSiteFilter(e.target.value)}
        style={{ width: "100%", padding: "10px" }}
      >
        <option value="All">All Sites</option>
        {[...new Set(hazards.map((risk) => risk.site).filter(Boolean))].map((site) => (
          <option key={site} value={site}>{site}</option>
        ))}
      </select>
    </div>

    <div>
      <label>Severity</label>
      <select
        value={severityFilter}
        onChange={(e) => setSeverityFilter(e.target.value)}
        style={{ width: "100%", padding: "10px" }}
      >
        <option value="All">All Severities</option>
        <option value="Critical">Critical</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
    </div>

    <div>
      <label>Status</label>
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        style={{ width: "100%", padding: "10px" }}
      >
        <option value="All">All Statuses</option>
        <option value="Open">Open</option>
        <option value="Under Review">Under Review</option>
        <option value="In Progress">In Progress</option>
        <option value="Resolved">Resolved</option>
      </select>
    </div>
  </div>
</section>
    <section className="metrics-grid">

      <MetricCard
        title="Total Risks"
       value={filteredRiskData.length}
        detail="All identified hazards"
        icon={AlertTriangle}
        tone="blue"
        trend="Across all construction sites"
      />

      <MetricCard
        title="Critical Risks"
        value={filteredRiskData.filter(h => h.severity === "Critical" && h.status !== "Resolved").length}
        detail="Require immediate attention"
       icon={AlertTriangle}
        tone="orange"
        trend="Unresolved critical hazards"
      />

      <MetricCard
        title="Open Risks"
        value={filteredRiskData.filter(h => h.status !== "Resolved").length}
        detail="Pending resolution"
        icon={Gauge}
        tone="purple"
        trend="Risks requiring action"
      />

      <MetricCard
        title="Resolved Risks"
        value={filteredRiskData.filter(h => h.status === "Resolved").length}
        detail="Successfully resolved"
        icon={ShieldCheck}
        tone="green"
        trend="Completed safety actions"
      />
    </section>
{/* Risk Severity Breakdown */}
<section className="analytics-grid">
  <div className="panel trend-panel">
    <div className="panel-header">
      <div>
        <h2>Risk Severity Breakdown</h2>
        <p>Distribution of unresolved construction risks</p>
      </div>
    </div>

    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[
              {
                name: "Critical",
                value: filteredRiskData.filter(h => h.severity === "Critical" && h.status !== "Resolved").length
              },
              {
                name: "High",
                value: filteredRiskData.filter(h => h.severity === "High" && h.status !== "Resolved").length
              },
              {
                name: "Medium",
                value: filteredRiskData.filter(h => h.severity === "Medium" && h.status !== "Resolved").length
              },
              {
                name: "Low",
                value: filteredRiskData.filter(h => h.severity === "Low" && h.status !== "Resolved").length
              }
            ]}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            <Cell fill="#ef4444" />
            <Cell fill="#f97316" />
            <Cell fill="#eab308" />
            <Cell fill="#22c55e" />
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
</section>

    {/* Site-wise Risk Analysis */}
<section className="panel trend-panel" style={{ marginTop: "20px" }}>
  <div className="panel-header">
    <div>
      <h3>Site-wise Risk Analysis</h3>
      <p>Risk distribution across construction sites</p>
    </div>
  </div>

  <div style={{ width: "100%", height: 320 }}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={siteRiskData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="site" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />

        <Bar dataKey="critical" name="Critical" fill="#ef4444" />
        <Bar dataKey="high" name="High" fill="#f97316" />
        <Bar dataKey="medium" name="Medium" fill="#eab308" />
        <Bar dataKey="low" name="Low" fill="#22c55e" />
      </BarChart>
    </ResponsiveContainer>
  </div>
</section>
{/* Risk Analytics */}
<section className="panel trend-panel" style={{ marginTop: "20px" }}>
  <div className="panel-header">
    <div>
      <h2>Risk Analytics</h2>
      <p>Identified versus resolved risks – Last 7 days</p>
    </div>
  </div>

  <div className="chart-legend">
    <span><i className="legend-blue" /> Identified</span>
    <span><i className="legend-green" /> Resolved</span>
  </div>

  <div className="chart-wrap">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={trendData}>
        <CartesianGrid stroke="#edf0f5" strokeDasharray="4 4" vertical={false} />
        <XAxis dataKey="day" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="risks"
          name="Identified"
          stroke="#4475e8"
          fill="#4475e8"
          fillOpacity={0.15}
        />
        <Area
          type="monotone"
          dataKey="resolved"
          name="Resolved"
          stroke="#17a673"
          fill="#17a673"
          fillOpacity={0.15}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
</section>
{/* Site-wise Risk Summary Table */}
<section className="panel trend-panel" style={{ marginTop: "20px" }}>
  <div className="panel-header">
    <div>
      <h3>Site-wise Risk Summary</h3>
      <p>Complete risk status across construction sites</p>
    </div>
  </div>

  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {["Site", "Total", "Critical", "High", "Medium", "Low", "Open", "Resolved"].map((heading) => (
            <th key={heading} style={{ padding: "12px", textAlign: "left", borderBottom: "1px solid #ddd" }}>
              {heading}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {siteRiskData.map((site) => (
          <tr key={site.site}>
            <td style={{ padding: "12px" }}>{site.site}</td>
            <td style={{ padding: "12px" }}>{site.total}</td>
            <td style={{ padding: "12px" }}>{site.critical}</td>
            <td style={{ padding: "12px" }}>{site.high}</td>
            <td style={{ padding: "12px" }}>{site.medium}</td>
            <td style={{ padding: "12px" }}>{site.low}</td>
            <td style={{ padding: "12px" }}>{site.open}</td>
            <td style={{ padding: "12px" }}>{site.resolved}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</section>
{/* Risk Priority Table */}
<section className="panel trend-panel" style={{ marginTop: "20px" }}>
  <div className="panel-header">
    <div>
      <h3>Risk Priority Table</h3>
      <p>Top 10 active risks ranked by risk score</p>
    </div>
  </div>

  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {["Hazard", "Site", "Severity", "Risk Score", "Status"].map((heading) => (
            <th key={heading} style={{
              padding: "12px",
              textAlign: "left",
              borderBottom: "1px solid #ddd"
            }}>
              {heading}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {riskPriorityData.map((risk) => (
          <tr key={risk.id}>
            <td style={{ padding: "12px" }}>{risk.title}</td>
            <td style={{ padding: "12px" }}>{risk.site}</td>
            <td style={{ padding: "12px" }}>{risk.severity}</td>
            <td style={{ padding: "12px" }}>{risk.riskScore}</td>
            <td style={{ padding: "12px" }}>{risk.status}</td>
          </tr>
        ))}

        {riskPriorityData.length === 0 && (
          <tr>
            <td colSpan={5} style={{ padding: "16px", textAlign: "center" }}>
              No active risks available
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</section>
{/* Recent Risk Activities */}
<section className="panel trend-panel" style={{ marginTop: "20px" }}>
  <div className="panel-header">
    <div>
      <h3>Recent Risk Activities</h3>
      <p>Latest 5 reported construction risks</p>
    </div>
  </div>

  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          {["Hazard", "Site", "Severity", "Status", "Date"].map((heading) => (
            <th
              key={heading}
              style={{
                padding: "12px",
                textAlign: "left",
                borderBottom: "1px solid #ddd",
              }}
            >
              {heading}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {recentRiskActivities.map((risk) => (
          <tr key={risk.id}>
            <td style={{ padding: "12px" }}>{risk.title}</td>
            <td style={{ padding: "12px" }}>{risk.site}</td>
            <td style={{ padding: "12px" }}>{risk.severity}</td>
            <td style={{ padding: "12px" }}>{risk.status}</td>
            <td style={{ padding: "12px" }}>
              {new Date(risk.createdAt).toLocaleDateString("en-US")}
            </td>
          </tr>
        ))}

        {recentRiskActivities.length === 0 && (
          <tr>
            <td colSpan={5} style={{ padding: "16px", textAlign: "center" }}>
              No recent activities available
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</section>

  </>
)}


{/* Compliance Page */}
{activePage === "Compliance" && (
  <section className="page-content">

   
{/* Compliance Agent Dashboard Metrics */}
<div className="panel-header">
  <div>
    <h2>Compliance Agent Dashboard</h2>
    <p>Monitor policy compliance, verification and audit activity</p>
  </div>
</div>

<div className="metrics-grid">

  <MetricCard
    title="Total Records"
    value={complianceEvents.length}
    detail="Total compliance events"
    icon={Activity}
    tone="blue"
  />

  <MetricCard
    title="Policy Matched"
    value={complianceEvents.filter(e => e.matched).length}
    detail="Matched safety policies"
    icon={ShieldCheck}
    tone="green"
  />

  <MetricCard
    title="Pending Review"
    value={complianceEvents.filter(
      e => e.review_status === "PENDING"
    ).length}
    detail="Awaiting human verification"
    icon={AlertTriangle}
    tone="orange"
  />

  <MetricCard
    title="Approved Reviews"
    value={complianceEvents.filter(
      e => e.review_status === "APPROVED"
    ).length}
    detail="Approved compliance reviews"
    icon={ShieldCheck}
    tone="green"
  />

  <MetricCard
    title="Rejected Reviews"
    value={complianceEvents.filter(
      e => e.review_status === "REJECTED"
    ).length}
    detail="Rejected compliance reviews"
    icon={AlertTriangle}
    tone="orange"
  />

</div>


    {/* Compliance Audit Trail */}
    <div className="table-card">

      <div className="incident-history-header">
        <div>
          <h3>Compliance Audit Trail</h3>
          <p>Policy matching and verification history</p>
        </div>

        <span className="record-count">
          {complianceEvents.length} Records
        </span>
      </div>

      <div className="table-responsive">
        <table className="data-table">

          <thead>
            <tr>
              <th>Alert ID</th>
              <th>Event ID</th>
              <th>Violation</th>
              <th>Rule ID</th>
              <th>Severity</th>
              <th>Policy Match</th>
              <th>Human Review</th>
            </tr>
          </thead>

          <tbody>
            {complianceEvents.length > 0 ? (
              complianceEvents.map((event, index) => (
                <tr key={event.event_id || index}>

                  <td>#{event.alert_id}</td>

                  <td>{event.event_id || "N/A"}</td>

                  <td>{event.event_type || "N/A"}</td>

                  <td>{event.rule_id || "Unmatched"}</td>

                  <td>{event.severity || "N/A"}</td>

                  <td>
                    <span
                      className={
                        event.matched
                          ? "status-success"
                          : "status-warning"
                      }
                    >
                      {event.matched ? "Matched" : "Unmatched"}
                    </span>
                  </td>

                  <td>
                    {event.review_status === "PENDING" ? (
                      <div className="review-actions">

                        <button
                          type="button"
                          className="approve-btn"
                          onClick={() =>
                            handleComplianceReview(
                              event.alert_id,
                              "APPROVED"
                            )
                          }
                        >
                          Approve
                        </button>

                        <button
                          type="button"
                          className="reject-btn"
                          onClick={() =>
                            handleComplianceReview(
                              event.alert_id,
                              "REJECTED"
                            )
                          }
                        >
                          Reject
                        </button>

                      </div>
                    ) : (
                      <span className="status-success">
                        {event.review_status}
                      </span>
                    )}
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-state">
                  No compliance records available yet.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>

  </section>
)}

{/* Incidents Page */}
{activePage === "Incidents" && (
  <section className="page-content">

    {/* Incident Management Header */}
    <div className="incident-page-header">
        <button
        type="button"
        className="approve-btn"
        onClick={() => setShowIncidentForm(true)}
      >
        + Create Incident
      </button>
    </div>

    {/* Create Incident Form */}
    {showIncidentForm && (
      <div className="table-card">

        <div className="incident-form-header">
          <div>
            <h3>Create New Incident</h3>
            <p>Enter actual safety incident details.</p>
          </div>

          <button
            type="button"
            className="approve-btn"
            onClick={() => setShowIncidentForm(false)}
          >
            Cancel
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateIncident();
          }}
        >
          <div className="incident-form-grid">

            <input
              placeholder="Incident Title *"
              value={newIncident.title}
              onChange={(e) =>
                setNewIncident({...newIncident, title: e.target.value})
              }
              required
            />

            <input
              placeholder="Site"
              value={newIncident.site}
              onChange={(e) =>
                setNewIncident({...newIncident, site: e.target.value})
              }
            />

            <input
              placeholder="Zone"
              value={newIncident.zone}
              onChange={(e) =>
                setNewIncident({...newIncident, zone: e.target.value})
              }
            />

            <input
              placeholder="Worker ID"
              value={newIncident.worker_id}
              onChange={(e) =>
                setNewIncident({...newIncident, worker_id: e.target.value})
              }
            />

            <input
              placeholder="Event ID"
              value={newIncident.event_id}
              onChange={(e) =>
                setNewIncident({...newIncident, event_id: e.target.value})
              }
            />

            <input
              placeholder="Incident Type"
              value={newIncident.incident_type}
              onChange={(e) =>
                setNewIncident({...newIncident, incident_type: e.target.value})
              }
            />

            <select
              value={newIncident.injury_level}
              onChange={(e) =>
                setNewIncident({...newIncident, injury_level: e.target.value})
              }
            >
              <option value="">Select Injury Level</option>
              <option value="Minor">Minor</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
              <option value="No Injury">No Injury</option>
            </select>

            <input
              type="number"
              min="0"
              placeholder="Medical Expenses"
              value={newIncident.medical_expenses}
              onChange={(e) =>
                setNewIncident({
                  ...newIncident,
                  medical_expenses: Number(e.target.value)
                })
              }
            />

            <input
              type="number"
              min="0"
              placeholder="Property Damage"
              value={newIncident.property_damage}
              onChange={(e) =>
                setNewIncident({
                  ...newIncident,
                  property_damage: Number(e.target.value)
                })
              }
            />

            <select
              value={newIncident.severity}
              onChange={(e) =>
                setNewIncident({...newIncident, severity: e.target.value})
              }
            >
              <option value="Low">Low Severity</option>
              <option value="Medium">Medium Severity</option>
              <option value="High">High Severity</option>
              <option value="Critical">Critical Severity</option>
            </select>

            <select
              value={newIncident.status}
              onChange={(e) =>
                setNewIncident({...newIncident, status: e.target.value})
              }
            >
              <option value="Open">Open</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
            </select>

            <input
              placeholder="Evidence filename or path"
              value={newIncident.evidence}
              onChange={(e) =>
                setNewIncident({...newIncident, evidence: e.target.value})
              }
            />

          </div>

          <textarea
            className="incident-description"
            placeholder="Incident Description"
            value={newIncident.description}
            onChange={(e) =>
              setNewIncident({...newIncident, description: e.target.value})
            }
          />

          <button type="submit" className="approve-btn">
            Save Incident
          </button>
        </form>
      </div>
    )}

    {/* Incident Metrics */}
    <div className="metrics-grid">

      <MetricCard
        title="Total Incidents"
        value={String(incidents.length).padStart(2, "0")}
        detail="Recorded safety incidents"
        icon={FileText}
        tone="blue"
      />

      <MetricCard
        title="High Severity"
        value={String(
          incidents.filter(
            (incident) =>
              ["High", "Critical"].includes(incident.severity)
          ).length
        ).padStart(2, "0")}
        detail="High and critical incidents"
        icon={AlertTriangle}
        tone="orange"
      />

      <MetricCard
        title="Open Incidents"
        value={String(
          incidents.filter(
            (incident) => incident.status === "Open"
          ).length
        ).padStart(2, "0")}
        detail="Awaiting resolution"
        icon={Activity}
        tone="green"
      />

    </div>

    {/* Incident History */}
    <div className="table-card">

      <div className="incident-history-header">
        <div>
          <h3>Incident History</h3>
          <p>All recorded construction safety incidents</p>
        </div>

        <span className="record-count">
          {incidents.length} Records
        </span>
      </div>

      <div className="table-responsive">
        <table className="data-table">

          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Title</th>
              <th>Site</th>
              <th>Worker ID</th>
              <th>Severity</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {incidents.length > 0 ? (
              incidents.map((incident) => (
                <tr key={incident.id}>
                  <td>#{incident.id}</td>
                  <td>{incident.title || incident.incident_type || "N/A"}</td>
                  <td>{incident.site || "N/A"}</td>
                  <td>{incident.worker_id || "N/A"}</td>
                  <td>{incident.severity || "N/A"}</td>
                  <td>{incident.status || "Open"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="empty-state">
                  No incidents recorded yet.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>

  </section>
)}

{/* Insurance Page */}
{activePage === "Insurance" && (
  <section className="page-content">

   
{/* Insurance Agent Dashboard */}
<div className="panel-header">
  <div>
    <h2>Insurance Agent Dashboard</h2>
    <p>Monitor incidents, financial exposure and insurance records</p>
  </div>
</div>

<div className="metrics-grid">

  <MetricCard
    title="Total Incidents"
    value={incidents.length}
    detail="Recorded safety incidents"
    icon={FileText}
    tone="blue"
  />

  <MetricCard
    title="High Severity"
    value={incidents.filter(
      incident =>
        String(incident.injury_level || "").toLowerCase() === "severe"
    ).length}
    detail="Severe injury incidents"
    icon={AlertTriangle}
    tone="orange"
  />

  <MetricCard
    title="Financial Exposure"
    value={`₹${incidents.reduce(
      (total, incident) =>
        total +
        Number(incident.medical_expenses || 0) +
        Number(incident.property_damage || 0),
      0
    ).toLocaleString("en-IN")}`}
    detail="Medical + property damage"
    icon={TrendingUp}
    tone="green"
  />

  <MetricCard
    title="Linked Events"
    value={incidents.filter(incident => incident.event_id).length}
    detail="Incidents linked to safety events"
    icon={Activity}
    tone="purple"
  />

  <MetricCard
    title="Workers Involved"
    value={new Set(
      incidents
        .map(incident => incident.worker_id)
        .filter(Boolean)
    ).size}
    detail="Unique workers in incident records"
    icon={Users}
    tone="blue"
  />

</div>


    {/* Insurance Incident History */}
    <div className="table-card">

      <div className="insurance-history-header">
        <div className="insurance-history-title">
          <h3>Insurance Incident History</h3>
          <p>Incident records and financial exposure details</p>
        </div>

        <span className="insurance-record-count">
          {incidents.length} Records
        </span>
      </div>

      <div className="table-responsive">
        <table className="data-table">

          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Worker ID</th>
              <th>Event ID</th>
              <th>Incident Type</th>
              <th>Injury Level</th>
              <th>Exposure</th>
              <th>Insurance Report</th>
            </tr>
          </thead>

          <tbody>
            {incidents.length > 0 ? (
              incidents.map((incident) => (
                <tr key={incident.id}>

                  <td>#{incident.id}</td>

                  <td>{incident.worker_id || "N/A"}</td>

                  <td>{incident.event_id || "N/A"}</td>

                  <td>{incident.incident_type || "N/A"}</td>

                  <td>
                    <span
                      className={
                        String(incident.injury_level || "").toLowerCase() === "severe"
                          ? "status-warning"
                          : "status-success"
                      }
                    >
                      {incident.injury_level || "Needs review"}
                    </span>
                  </td>

                  <td>
                    ₹{(
                      Number(incident.medical_expenses || 0) +
                      Number(incident.property_damage || 0)
                    ).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="approve-btn"
                      onClick={() => handleViewInsuranceReport(incident)}
                    >
                      View Report
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-state">
                  No insurance records available yet.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>

  </section>
)}

{/* Reporting Agent Page */}
{activePage === "Reporting Agent" && (
  <section className="page-content reporting-dashboard">

    {/* Overview Cards */}
    <div className="reporting-overview-grid">

      <MetricCard
        title="Total Incidents"
        value={incidents.length}
        detail="Available incident records"
        icon={FileText}
        tone="blue"
      />

      <MetricCard
        title="Safety Agent"
        value="Integrated"
        detail="Safety findings and alerts"
        icon={ShieldCheck}
        tone="green"
      />

      <MetricCard
        title="Compliance Agent"
        value="Integrated"
        detail="Policy compliance"
        icon={ClipboardCheck}
        tone="orange"
      />

      <MetricCard
        title="Insurance Agent"
        value="Integrated"
        detail="Financial exposure"
        icon={TrendingUp}
        tone="purple"
      />

    </div>

    {/* Report Generation */}
    <div className="reporting-panel">

      <div className="reporting-section-heading">
        <h3>Generate Incident Summary Report</h3>
        <p>
          Generate a combined PDF report with incident and safety information.
        </p>
      </div>

      <div className="report-form-grid">

        <div>
          <label>Incident ID *</label>
          <select
            value={reportIncidentId}
            onChange={(e) => setReportIncidentId(e.target.value)}
          >
            <option value="">Select Incident</option>
            {incidents.map((incident) => (
              <option key={incident.id} value={incident.id}>
                #{incident.id} - {incident.title || incident.incident_type || "Incident"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Safety Alert ID (Optional)</label>
          <input
            type="number"
            min="1"
            placeholder="Enter Safety Alert ID"
            value={reportAlertId}
            onChange={(e) => setReportAlertId(e.target.value)}
          />
        </div>

      </div>

      <button
        type="button"
        className="download-report-btn"
        disabled={!reportIncidentId || reportLoading}
        onClick={async () => {
          setReportLoading(true);
          setReportError("");

          try {
            let url =
              `http://127.0.0.1:8000/api/incidents/${reportIncidentId}/report`;

            if (reportAlertId.trim()) {
              url += `?alert_id=${encodeURIComponent(reportAlertId)}`;
            }

            const response = await fetch(url);

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.detail || "Report generation failed");
            }

            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `BuildSafe_Incident_Report_${reportIncidentId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(downloadUrl);

            setReportError("PDF report downloaded successfully!");

          } catch (error) {
            setReportError(error.message || "Unable to download report.");
          } finally {
            setReportLoading(false);
          }
        }}
      >
        {reportLoading ? "Generating Report..." : "Download PDF Report"}
      </button>

      {reportError && (
        <p
          className="report-feedback"
          style={{
            color: reportError.includes("successfully") ? "#16a34a" : "#dc2626"
          }}
        >
          {reportError}
        </p>
      )}

    </div>

    {/* Available Incident Records */}
    <div className="report-table-panel">

      <h3>Available Incident Records</h3>

      <div className="table-responsive">
        <table className="data-table">

          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Incident Title</th>
              <th>Worker ID</th>
              <th>Severity</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {incidents.length > 0 ? (
              incidents.map((incident) => (
                <tr key={incident.id}>
                  <td>#{incident.id}</td>
                  <td>{incident.title || incident.incident_type || "N/A"}</td>
                  <td>{incident.worker_id || "N/A"}</td>
                  <td>{incident.severity || "N/A"}</td>
                  <td>{incident.status || "Open"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="empty-state">
                  No incident records available.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>

  </section>
)}


{/* AI Vision page */}
{activePage === "AI Vision" && (
  <section style={{ padding: "20px 0" }}>
    <div
      style={{
        maxWidth: "600px",
        width: "100%",
        boxSizing: "border-box",
        margin: "10px auto",
        padding: "24px",
        border: "2px dashed #64748b",
        borderRadius: "14px",
        textAlign: "center",
        background: "linear-gradient(135deg, #f1f5f9, #ffffff)",
        boxShadow: "0 4px 14px rgba(15, 23, 42, 0.08)",
      }}
    >
      <div
        style={{
          width: "48px",
          height: "48px",
          margin: "0 auto 10px",
          borderRadius: "50%",
          background: "#e2e8f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
        }}
      >
        📷
      </div>

      <h3 style={{ color: "#1e293b", margin: "0 0 8px" }}>
        AI Hazard Detection
      </h3>

      <p style={{ color: "#64748b", margin: "0 0 20px" }}>
        Upload a construction site image to detect safety hazards.
      </p>

      <label
        htmlFor="hazard-image"
        style={{
          display: "inline-block",
          padding: "12px 26px",
          background: "#1e293b",
          color: "#ffffff",
          fontWeight: "700",
          borderRadius: "9px",
          cursor: "pointer",
        }}
      >
        📁 Choose Image
      </label>

      <input
        id="hazard-image"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0] || null;

          if (
            file &&
            !["image/png", "image/jpeg", "image/webp"].includes(file.type)
          ) {
            event.target.value = "";
            setSelectedImage(null);
            setDetections([]);
            return;
          }

          setSelectedImage(file);
          setDetections([]);
        }}
        style={{ display: "none" }}
      />

      <p style={{ color: "#64748b", fontSize: "12px", marginTop: "16px" }}>
        Supported formats: JPG, PNG, WEBP
      </p>

      {selectedImage && (
        <div
          style={{
            marginTop: "22px",
            padding: "16px",
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            borderRadius: "12px",
            textAlign: "left",
          }}
        >
          <p style={{ color: "#166534", fontWeight: "700", marginTop: 0 }}>
            ✓ Image Selected Successfully
          </p>

          <p
            style={{
              color: "#334155",
              fontSize: "14px",
              overflowWrap: "anywhere",
            }}
          >
            {selectedImage.name}
          </p>

          <div
  style={{
    position: "relative",
    width: "100%",
    maxWidth: "420px",
    margin: "12px auto 0",
  }}
>
  <img
    src={URL.createObjectURL(selectedImage)}
    alt="Selected construction site preview"
    onLoad={(event) => {
      setImageDimensions({
        width: event.currentTarget.naturalWidth,
        height: event.currentTarget.naturalHeight,
      });
    }}
    style={{
      display: "block",
      width: "100%",
      height: "auto",
      maxHeight: "280px",
      objectFit: "contain",
      borderRadius: "10px",
      background: "#f8fafc",
      border: "1px solid #e2e8f0",
    }}
  />

  {imageDimensions.width > 0 &&
    imageDimensions.height > 0 &&
    detections.map((item, index) => {
      if (!Array.isArray(item.box) || item.box.length < 4) {
        return null;
      }

      const [x1, y1, x2, y2] = item.box;
      const label = String(item.label || "Object");
      const isViolation =
        /no[-_\s]?(safety[-_\s]?)?vest|no[-_\s]?helmet|without/i.test(
          label
        );

      return (
        <div
          key={index}
          style={{
            position: "absolute",
            left: `${(x1 / imageDimensions.width) * 100}%`,
            top: `${(y1 / imageDimensions.height) * 100}%`,
            width: `${((x2 - x1) / imageDimensions.width) * 100}%`,
            height: `${((y2 - y1) / imageDimensions.height) * 100}%`,
            border: `2px solid ${isViolation ? "#ef4444" : "#22c55e"}`,
            boxSizing: "border-box",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: "-22px",
              left: "-2px",
              background: isViolation ? "#ef4444" : "#22c55e",
              color: "white",
              padding: "3px 5px",
              fontSize: "11px",
              fontWeight: "700",
              whiteSpace: "nowrap",
            }}
          >
            {label}{" "}
            {typeof item.confidence === "number"
              ? `${(item.confidence * 100).toFixed(1)}%`
              : ""}
          </span>
        </div>
      );
    })}
</div>
</div>
)}
<div style={{ display: "flex", gap: "12px", marginTop: "20px", flexWrap: "wrap" }}>
  <input
    type="text"
    placeholder="Project ID"
    value={projectId}
    onChange={(e) => setProjectId(e.target.value)}
  />

  <input
    type="text"
    placeholder="Worker ID"
    value={workerId}
    onChange={(e) => setWorkerId(e.target.value)}
  />

<select
  value={zone}
  onChange={(e) => setZone(e.target.value)}
>
  <option value="">Select Zone</option>
  <option value="Zone A – Tower Crane Sector">Zone A – Tower Crane Sector</option>
  <option value="Zone B – Perimeter Scaffolding">Zone B – Perimeter Scaffolding</option>
  <option value="Zone C – Ground Trench & Excavation">Zone C – Ground Trench & Excavation</option>
  <option value="Zone D – Floor 4 Concrete Pour">Zone D – Floor 4 Concrete Pour</option>
</select>
</div>

      <button
        className="primary-button"
        onClick={handleDetect}
        disabled={!selectedImage}
        style={{
          display: "inline-block",
          marginTop: "20px",
          padding: "14px 28px",
          background: selectedImage ? "#1e293b" : "#cbd5e1",
          color: selectedImage ? "#ffffff" : "#64748b",
          fontSize: "16px",
          fontWeight: "700",
          border: "1px solid #334155",
          borderRadius: "10px",
          cursor: selectedImage ? "pointer" : "not-allowed",
        }}
      >
        🔍 Detect Hazards
      </button>

      {detections.length > 0 && (
        <div style={{ marginTop: "24px", textAlign: "left" }}>
          <h3 style={{ color: "#1e293b" }}>Detection Results</h3>

          {detections.map((item, index) => (
            <div
              key={index}
              style={{
                padding: "14px 16px",
                marginTop: "10px",
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                background: "#ffffff",
              }}
            >
              <strong style={{ color: "#1e293b" }}>
                {item.label}
              </strong>

              <p style={{ margin: "6px 0 0", color: "#64748b" }}>
                Confidence:{" "}
                {typeof item.confidence === "number"
                  ? `${(item.confidence * 100).toFixed(1)}%`
                  : item.confidence ?? "N/A"}
              </p>
            </div>
          ))}
        </div>
      )}
      {langGraphResult && (
  <div
    style={{
      marginTop: "24px",
      padding: "18px",
      border: "1px solid #cbd5e1",
      borderRadius: "10px",
      background: "#f8fafc",
      textAlign: "left",
    }}
  >
    <h3>LangGraph Safety Decision</h3>

    <p>
      <strong>Safety Status:</strong>{" "}
      {langGraphResult.safety_assessment?.status}
    </p>

    <p>
      <strong>Recommended Action:</strong>{" "}
      {langGraphResult.decision?.action}
    </p>

    <p>
      <strong>Human Review:</strong>{" "}
      {langGraphResult.decision?.human_review_required
        ? "Required"
        : "Not Required"}
    </p>

    <p>{langGraphResult.safety_assessment?.reason}</p>
  </div>
)}
{/* Worker Safety Assessment */}
{safetyFindings.length > 0 && (
  <div style={{
    marginTop: "28px",
    textAlign: "left",
    background: "#f8fafc",
    padding: "22px",
    borderRadius: "16px",
    border: "1px solid #e2e8f0"
  }}>
    <h3 style={{
      fontSize: "20px",
      color: "#0f172a",
      marginBottom: "18px"
    }}>
      Worker Safety Assessment
    </h3>

    {safetyFindings.map((finding, index) => (
      <div key={index} style={{
        padding: "18px",
        marginBottom: "12px",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        background: "#ffffff"
      }}>
        <strong style={{ color: "#0f172a" }}>
          {finding.worker || `Worker ${index + 1}`}
        </strong>

        <p style={{ color: "#475569", margin: "10px 0 5px" }}>
          <strong>Helmet:</strong> {finding.helmet_status}
        </p>
        <p style={{ color: "#475569", margin: "5px 0" }}>
          <strong>Safety Vest:</strong> {finding.vest_status}
        </p>
        <p style={{ color: "#475569", margin: "5px 0" }}>
          <strong>Assessment:</strong> {finding.assessment}
        </p>
        <p style={{ color: "#64748b", marginBottom: 0 }}>
          {finding.message}
        </p>
      </div>
    ))}
  </div>
)}

{/* Safety Alert History */}
{alertHistory.length > 0 && (
  <div>
    <h3>Safety Alert History</h3>

    {alertHistory.map((alert) => {
      const isHazard = alert.safety_status === "POTENTIAL_HAZARD";

      const handleReview = async (status) => {
        try {
          const response = await fetch(
            `http://127.0.0.1:8000/api/safety-alerts/${alert.id}/review?status=${status}`,
            {
              method: "PUT",
            }
          );

          if (!response.ok) {
            throw new Error("Review update failed");
          }

          window.alert(
  `Alert ${status.toLowerCase()} successfully!`
);

          await loadAlertHistory();
        } catch (error) {
          console.error("Review error:", error);
          window.alert("Unable to update review status.");
        }
      };

      return (
        <div
          key={alert.id}
          style={{
            padding: "18px",
            marginBottom: "12px",
            border: "1px solid #e2e8f0",
            borderLeft: `5px solid ${isHazard ? "#dc2626" : "#d97706"}`,
            borderRadius: "12px",
            background: "#ffffff",
            boxShadow: "0 2px 6px rgba(15,23,42,0.04)"
          }}
        >
          <strong>
            {alert.safety_status.replaceAll("_", " ")}
          </strong>

          <p><strong>Action:</strong> {alert.recommended_action}</p>
          <p>
            <strong>Review Status:</strong>{" "}
            {alert.review_status || "PENDING"}
          </p>
          <p>
            <strong>Human Review:</strong>{" "}
            {alert.human_review_required ? "Required" : "Not Required"}
          </p>
          <p><strong>Message:</strong> {alert.message}</p>

          {alert.image_path && (
            <img
              src={`http://127.0.0.1:8000/${alert.image_path}`}
              alt="Safety alert"
              style={{
                width: "220px",
                maxWidth: "100%",
                borderRadius: "8px",
                marginTop: "10px"
              }}
            />
          )}

          {alert.review_status !== "APPROVED" &&
           alert.review_status !== "REJECTED" && (
            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <button
                onClick={() => handleReview("APPROVED")}
                style={{
                  background: "#16a34a",
                  color: "white",
                  padding: "9px 16px",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer"
                }}
              >
                Approve
              </button>

              <button
                onClick={() => handleReview("REJECTED")}
                style={{
                  background: "#dc2626",
                  color: "white",
                  padding: "9px 16px",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer"
                }}
              >
                Reject
              </button>
            </div>
          )}

          <p style={{ fontSize: "12px", color: "#64748b" }}>
            {new Date(alert.created_at).toLocaleString()}
          </p>
        </div>
      );
    })}
  </div>
)}


      {selectedImage && detections.length === 0 && (
        <p style={{ marginTop: "14px", color: "#64748b" }}>
          Your image is ready. Click Detect Hazards to analyze it.
        </p>
      )}
    </div>
  </section>
)}

{/* AI Agents page */}
{activePage === "AI Agents" && (
  <section style={{ padding: "20px 0" }}>
    <div
      style={{
        padding: "24px",
        border: "1px solid #e2e8f0",
        borderRadius: "14px",
        background: "#ffffff",
        boxShadow: "0 4px 14px rgba(15, 23, 42, 0.06)",
      }}
    >
      <h2 style={{ marginTop: 0, color: "#1e293b" }}>
        Site Risk Agent
      </h2>

      <p style={{ color: "#64748b" }}>
        Review current site hazards and get rule-based safety recommendations.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
          margin: "20px 0",
        }}
      >
        <div style={{ padding: "16px", background: "#fef2f2", borderRadius: "10px" }}>
          <p style={{ margin: 0, color: "#991b1b" }}>Critical risks</p>
          <h2 style={{ marginBottom: 0 }}>
            {hazards.filter(h => h.severity?.toLowerCase() === "critical" && h.status?.toLowerCase() !== "resolved").length}
          </h2>
        </div>

        <div style={{ padding: "16px", background: "#fff7ed", borderRadius: "10px" }}>
          <p style={{ margin: 0, color: "#9a3412" }}>Open risks</p>
          <h2 style={{ marginBottom: 0 }}>
            {hazards.filter(h => h.status?.toLowerCase() === "open").length}
          </h2>
        </div>

        <div style={{ padding: "16px", background: "#f0fdf4", borderRadius: "10px" }}>
          <p style={{ margin: 0, color: "#166534" }}>Resolved risks</p>
          <h2 style={{ marginBottom: 0 }}>
            {hazards.filter(h => h.status?.toLowerCase() === "resolved").length}
          </h2>
        </div>
      </div>

      <h3 style={{ color: "#1e293b" }}>Safety recommendations</h3>

      {hazards.filter(h => h.status?.toLowerCase() !== "resolved").length === 0 ? (
        <p style={{ color: "#166534" }}>
          No unresolved hazards in the current dashboard data. Continue routine site inspections.
        </p>
      ) : (
        hazards
          .filter(h => h.status?.toLowerCase() !== "resolved")
          .sort((a, b) => (b.riskScore ?? 0) - (a.riskScore ?? 0))
          .slice(0, 5)
          .map(h => (
            <div
              key={h.id}
              style={{
                padding: "14px",
                marginTop: "10px",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
              }}zones-grid
            >
              <strong style={{ color: "#1e293b" }}>
                {h.title} — {h.site}
              </strong>
              <p style={{ margin: "6px 0", color: "#64748b" }}>
                Severity: {h.severity} · Risk score: {h.riskScore ?? "N/A"}
              </p>
              <p style={{ margin: 0, color: "#334155" }}>
                {h.severity?.toLowerCase() === "critical" || h.severity?.toLowerCase() === "high"
                  ? "Recommended action: Stop the affected activity if unsafe, secure the area, and have the site supervisor correct the hazard before work resumes."
                  : "Recommended action: Ask the site supervisor to inspect the hazard, apply suitable controls, and verify the correction."}
              </p>
            </div>
          ))
      )}
    </div>
  </section>
)}


          {activePage === "Overview" ? (
            <>
              <section className="analytics-grid">
                <div className="panel trend-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Site Risk Analytics</h2>
                      <p>Hazards identified versus resolved</p>
                    </div>
                    <button className="subtle-button" onClick={() => setNotice("Showing the last 7 days of sample analytics.")}>Last 7 days <ChevronDown size={14} /></button>
                  </div>
                  <div className="chart-legend">
                    <span><i className="legend-blue" /> Identified</span>
                    <span><i className="legend-green" /> Resolved</span>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                        <defs>
                          <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4475e8" stopOpacity={0.2} />
                            <stop offset="100%" stopColor="#4475e8" stopOpacity={0.01} />
                          </linearGradient>
                          <linearGradient id="resolvedFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#17a673" stopOpacity={0.15} />
                            <stop offset="100%" stopColor="#17a673" stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#edf0f5" strokeDasharray="4 4" vertical={false} />
                        <XAxis dataKey="day" tick={{ fill: "#8993a5", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fill: "#8993a5", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="risks" name="Identified" stroke="#4475e8" strokeWidth={2.5} fill="url(#riskFill)" />
                        <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#17a673" strokeWidth={2.5} fill="url(#resolvedFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel intelligence-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Risk Intelligence</h2>
                      <p>Current site risk assessment</p>
                    </div>
                    <span className="mini-icon"><Gauge size={18} /></span>
                  </div>
                  <div className="score-area">
                    <div className="score-ring" style={{ "--score": `${riskScore * 3.6}deg` }}>
                      <div className="score-ring-inner">
                        <strong>{riskScore}</strong>
                        <span>out of 100</span>
                      </div>
                    </div>
                    <div className="score-label">
                      <span className="score-status"><i /> {riskScore >= 70 ? "High risk" : riskScore >= 40 ? "Moderate risk" : "Low risk"}</span>
                      <p>Illustrative score based on unresolved demo hazards.</p>
                    </div>
                  </div>
                  <div className="risk-breakdown">
                    <div><span><i className="risk-dot critical-dot" /> Critical</span><strong>{hazards.filter(h => h.severity === "Critical" && h.status !== "Resolved").length}</strong></div>
                    <div><span><i className="risk-dot high-dot" /> High</span><strong>{hazards.filter(h => h.severity === "High" && h.status !== "Resolved").length}</strong></div>
                    <div><span><i className="risk-dot medium-dot" /> Medium / Low</span><strong>{hazards.filter(h => ["Medium", "Low"].includes(h.severity) && h.status !== "Resolved").length}</strong></div>
                  </div>
                  <button className="text-link" onClick={() => setActivePage("Risk Workspace")}>View risk insights <ArrowUpRight size={16} /></button>
                </div>
              </section>
              
            

{/* High-Risk Monitored Zones with Integrated Risk Heat Map */}
<section className="page-content monitored-zones">
  <div className="section-heading">
    <div>
      <h2>High-Risk Monitored Zones</h2>
      <p>
        Monitor safety conditions and risk levels across construction zones.
      </p>
    </div>
  </div>

  {/* Zone Cards */}
  <div className="zones-grid">
    {zoneAnalytics
      .filter((analytics) =>
        ["Zone A", "Zone B", "Zone C", "Zone D"].includes(
          analytics.zone?.trim()
        )
      )
      .map((analytics, index) => {

        const zoneDetails = {
          "Zone A": {
            title: "Tower Crane Sector",
            image: "zone-a",
            protection: "Crane safety inspection"
          },
          "Zone B": {
            title: "Perimeter Scaffolding",
            image: "zone-b",
            protection: "Edge protection and safety harness"
          },
          "Zone C": {
            title: "Ground Trench & Excavation",
            image: "zone-c",
            protection: "Excavation barriers"
          },
          "Zone D": {
            title: "Floor 4 Concrete Pour",
            image: "zone-d",
            protection: "PPE and fall protection"
          }
        };

        const item = zoneDetails[analytics.zone.trim()];
        const riskLevel = analytics.risk_level || "No Data";
        const riskClass = riskLevel.toLowerCase();

        return (
          <div className="zone-card" key={analytics.zone || index}>
            <div className={`zone-image ${item.image}`}>
              <span>{analytics.zone.toUpperCase()}</span>
            </div>

            <div className="zone-info">
              <h3>{item.title}</h3>

              <span className={`risk-label ${riskClass}`}>
                {zoneAnalyticsLoading
                  ? "Loading..."
                  : `${riskLevel} Risk`}
              </span>

              <p>
                Risk Score: {analytics.risk_score ?? "--"}
              </p>

              <p>
                Total Incidents: {analytics.total_incidents ?? "--"}
              </p>

              <p>
                <strong>Workers:</strong>{" "}
                {analytics.worker_count ?? "--"}
              </p>

              <p>
                Recommended Protection: {item.protection}
              </p>

              <button onClick={() => setActivePage("Risks")}>
                Inspect Zone
              </button>
            </div>
          </div>
        );
      })}
  </div>

  {/* Zone-wise Risk Score Chart */}
  <div className="zone-chart-container">
    <h3>Zone-wise Risk Score Analytics</h3>
    <p>Comparison of risk scores across monitored zones.</p>

    <div className="zone-chart">
      {["Zone A", "Zone B", "Zone C", "Zone D"].map((zone) => {
        const analytics = zoneAnalytics.find(
          (z) => z.zone?.trim().toLowerCase() === zone.toLowerCase()
        );

        const score = Number(analytics?.risk_score) || 0;

        const maxScore = Math.max(
          1,
          ...zoneAnalytics.map((z) => Number(z.risk_score) || 0)
        );

        const riskLevel =
          analytics?.risk_level?.toLowerCase() || "no-data";

        return (
          <div className="zone-chart-row" key={zone}>
            <span className="zone-chart-label">{zone}</span>

            <div className="zone-chart-track">
              <div
                className={`zone-chart-bar ${riskLevel}`}
                style={{
                  width: analytics
                    ? `${(score / maxScore) * 100}%`
                    : "0%"
                }}
              />
            </div>

            <strong>{analytics ? score : "--"}</strong>
          </div>
        );
      })}
    </div>
  </div>
  {/* Integrated Risk Heat Map Legend */}
  <div className="heatmap-legend">
    <span className="legend-high">High Risk</span>
    <span className="legend-medium">Medium Risk</span>
    <span className="legend-low">Low Risk</span>
    <span className="legend-empty">No Data</span>
  </div>

</section>

  <section className="panel hazards-panel">
    <div className="panel-header hazards-heading">
      <div>
        <h2>Priority Hazards</h2>
        <p>Review and manage recently reported site risks</p>
      </div>
      <button
        className="subtle-button"
        onClick={() => setActivePage("Site Risks")}
      >
        View all hazards <ArrowUpRight size={15} />
      </button>
    </div>

    <HazardTable
      hazards={hazards.slice(0, 4)}
      onStatusChange={updateStatus}
    />
  </section>
  
</>
) : activePage === "Site Risks" ? (
  <section className="panel hazards-panel">
    <div className="panel-header hazards-heading">
      <div>
        <h2>{activePage} Management</h2>
        <p>Search, review and update the current demo records.</p>
      </div>
      <button
        className="primary-button"
        onClick={() => setShowModal(true)}
      >
        <Plus size={17} /> Add hazard
      </button>
    </div>

    <div className="table-toolbar">
      <div className="search-box">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search hazards, sites..."
        />
      </div>

      <div className="filter-box">
        <SlidersHorizontal size={16} />
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
      </div>
    </div>

    <HazardTable
      hazards={filteredHazards}
      onStatusChange={updateStatus}
    />

    {filteredHazards.length === 0 && (
      <div className="empty-state">
        No hazards match your search.
      </div>
    )}
 
</section>
)

 : activePage === "User Management" && isAdmin ? (
  <section className="page-content">
    <div className="admin-section-heading">
      <h3>User Management</h3>
      <p>View and manage accounts registered on the BuildSafe AI platform.</p>
    </div>

    <section className="metrics-grid admin-overview-grid">
      <MetricCard title="Total Users" value={managedUsers.length} detail="Registered user accounts" icon={Users} tone="blue" trend="User management" />
      <MetricCard title="Active Users" value={activeManagedUsers} detail="Accounts enabled" icon={CheckCircle2} tone="green" trend="Account status" />
      <MetricCard title="Inactive Users" value={inactiveManagedUsers} detail="Accounts disabled" icon={X} tone="orange" trend="Account status" />
    </section>

    <section className="panel hazards-panel">
      <div className="panel-header hazards-heading">
        <div>
          <h2>All Platform Users</h2>
          <p>Search accounts, change status or remove a user.</p>
        </div>
        <button className="subtle-button" onClick={refreshManagedUsers}>Refresh Users</button>
      </div>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search by name or email..." />
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>REGISTERED</th><th>STATUS</th><th>ACTION</th></tr></thead>
          <tbody>
            {visibleManagedUsers.map((user) => (
              <tr key={user.id || user.email}>
                <td><strong>{user.name || "—"}</strong></td>
                <td>{user.email}</td>
                <td>User</td>
                <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Not available"}</td>
                <td><span className={`status-badge ${user.status === "Inactive" ? "status-open" : "status-resolved"}`}>{user.status || "Active"}</span></td>
                <td>
                  <div className="user-management-actions">
                    <button className="subtle-button" onClick={() => updateManagedUserStatus(user.email, user.status === "Inactive" ? "Active" : "Inactive")}>{user.status === "Inactive" ? "Activate" : "Deactivate"}</button>
                    <button className="subtle-button" onClick={() => deleteManagedUser(user.email)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visibleManagedUsers.length === 0 && <div className="empty-state">No registered users found.</div>}
    </section>
  </section>
)

: activePage === "Admin Dashboard" && isAdmin ? (
  <section className="page-content admin-dashboard">

    {/* Dashboard Header */}
    <div className="admin-welcome">
      
    </div>

    {/* System Overview */}
    <div className="admin-section-heading">
      <h3>System Overview</h3>
      <p>Overall project, safety and compliance statistics</p>
    </div>

    <section className="metrics-grid admin-overview-grid">
      <MetricCard
        title="Total Projects"
        value={projects.length}
        detail="Registered projects"
        icon={ClipboardCheck}
        tone="blue"
        trend="Project management"
      />

      <MetricCard
        title="Workers Detected"
        value={workerCount}
        detail="AI Vision detections"
        icon={Users}
        tone="green"
        trend="AI Vision"
      />

      <MetricCard
        title="Active Safety Alerts"
        value={openCount}
        detail="Open safety risks"
        icon={AlertTriangle}
        tone="orange"
        trend="Safety monitoring"
      />

      <MetricCard
        title="Total Incidents"
        value={incidents.length}
        detail="Recorded incidents"
        icon={Activity}
        tone="purple"
        trend="Incident management"
      />

      <MetricCard
        title="Compliance Records"
        value={complianceEvents.length}
        detail="Compliance events"
        icon={ShieldCheck}
        tone="blue"
        trend="Policy monitoring"
      />
    </section>


{/* Pending Reviews */}
<div className="admin-section-heading">
  <h3>Pending Reviews & Alerts</h3>
  <p>Safety alerts requiring attention</p>
</div>

<section className="metrics-grid admin-overview-grid">

  <MetricCard
    title="Pending Reviews"
    value={alertHistory.filter(
      (alert) =>
        String(alert.review_status || "").toUpperCase() === "PENDING"
    ).length}
    detail="Awaiting review"
    icon={AlertTriangle}
    tone="orange"
    trend="Human review required"
  />

  <MetricCard
    title="Critical Risks"
    value={criticalCount}
    detail="Unresolved critical hazards"
    icon={Activity}
    tone="purple"
    trend="Risk monitoring"
  />

  <MetricCard
    title="Resolved Risks"
    value={resolvedCount}
    detail="Resolved safety hazards"
    icon={ShieldCheck}
    tone="green"
    trend="Risk resolution"
  />

</section>
 {/* Risk Analytics */}
    <div className="admin-section-heading">
      <h3>Risk Analytics</h3>
      <p>Incident severity and risk distribution</p>
    </div>

    <div className="admin-chart-grid">
      <div className="panel admin-modern-panel">
        <div className="panel-header">
          <div>
            <h2>Risk Level Distribution</h2>
            <p>Hazards grouped by severity</p>
          </div>
          <AlertTriangle size={22} />
        </div>

        {hazards.length > 0 ? (
          <div className="admin-chart">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={[
                    {
                      name: "Critical",
                      value: hazards.filter(
                        h => h.severity?.toLowerCase() === "critical"
                      ).length
                    },
                    {
                      name: "High",
                      value: hazards.filter(
                        h => h.severity?.toLowerCase() === "high"
                      ).length
                    },
                    {
                      name: "Medium",
                      value: hazards.filter(
                        h => h.severity?.toLowerCase() === "medium"
                      ).length
                    },
                    {
                      name: "Low",
                      value: hazards.filter(
                        h => h.severity?.toLowerCase() === "low"
                      ).length
                    }
                  ].filter(item => item.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={95}
                  label
                >
                  {["#dc2626", "#f97316", "#eab308", "#16a34a"].map(
                    (color, index) => (
                      <Cell key={index} fill={color} />
                    )
                  )}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>No hazard data available.</p>
        )}
      </div>

      {/* Zone Analytics */}
      <div className="panel admin-modern-panel">
        <div className="panel-header">
          <div>
            <h2>Zone-wise Risk Analysis</h2>
            <p>Risk score across construction zones</p>
          </div>
          <Activity size={22} />
        </div>

        {zoneAnalyticsLoading ? (
          <p>Loading zone analytics...</p>
        ) : zoneAnalytics.length > 0 ? (
          <div className="admin-chart">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={zoneAnalytics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="zone" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="risk_score"
                  name="Risk Score"
                  fill="#f99a16"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>No zone analytics available.</p>
        )}
      </div>
    </div>


    {/* Agent Monitoring */}
<div className="admin-section-heading">
  <h3>Agent Monitoring</h3>
  <p>Monitor the status and activities of intelligent agents.</p>
</div>

<div className="admin-agent-grid">
  {[
    
 {
  name: "Site Risks",
  description: "Hazard identification and risk monitoring",
  status: "System Ready",
  icon: "⚠️",
  page: "Site Risks",
  statusClass: "ready"
},
    {
      name: "Compliance Agent",
      description: "Policy and compliance monitoring",
      status: "Module Available",
      icon: "📋",
      page: "Compliance",
      statusClass: "available"
    },
    {
      name: "Insurance Agent",
      description: "Incident and financial risk assessment",
      status: "Module Available",
      icon: "💼",
      page: "Insurance",
      statusClass: "available"
    },
 {
  name: "Reporting Agent",
  description: "Report generation and analytics",
  status: "Module Available",
  icon: "📊",
  page: "Reporting Agent",
  statusClass: "available"
}
  ].map((agent) => (
    <div className="panel admin-agent-card" key={agent.name}>
      <div className="admin-agent-card-top">
        <div className="admin-agent-icon">
          <span>{agent.icon}</span>
        </div>

        <span className={`admin-agent-status ${agent.statusClass}`}>
          <i className="live-dot" />
          {agent.status}
        </span>
      </div>

      <h3>{agent.name}</h3>
      <p>{agent.description}</p>

      <button
        className="admin-agent-link"
        onClick={() => setActivePage(agent.page)}
      >
        View Details <ArrowUpRight size={16} />
      </button>
    </div>
  ))}
</div>
     

 {/* System Modules */}
<div className="admin-section-heading">
  <h3>System Modules</h3>
  <p>Manage all construction operations from one place.</p>
</div>

<div className="admin-module-grid">
  {[
    {
      name: "Project Management",
      description: "Sites, teams and project progress",
      icon: "🏗️",
      page: "Projects"
    },
    {
      name: "Incident Management",
      description: "Incidents and safety alerts",
      icon: "🚨",
      page: "Incidents"
    },
    {
      name: "AI Vision",
      description: "AI-powered construction site image detection",
      icon: "👁️",
      page: "AI Vision"
    },
    {
      name: "Risk Workspace",
      description: "Risk assessment and monitoring workspace",
      icon: "📈",
      page: "Risk Workspace"
    }
  ].map((module) => (
    <div className="panel admin-module-card" key={module.name}>
      <div className="admin-module-icon">
        <span>{module.icon}</span>
      </div>

      <h3>{module.name}</h3>
      <p>{module.description}</p>

      <button
        className="admin-module-link"
        onClick={() => setActivePage(module.page)}
      >
        Explore Module <ArrowUpRight size={16} />
      </button>
    </div>
  ))}
</div>
   
    {/* Insurance Analytics */}
    <div className="admin-section-heading">
      <h3>Insurance & Financial Analytics</h3>
      <p>Financial exposure calculated from incident records</p>
    </div>

    <div className="panel admin-modern-panel">
      <div className="panel-header">
        <div>
          <h2>Incident-wise Financial Exposure</h2>
          <p>Medical expenses + property damage</p>
        </div>
        <FileText size={22} />
      </div>

      <MetricCard
        title="Total Financial Exposure"
        value={`₹${incidents.reduce(
          (total, incident) =>
            total +
            Number(incident.medical_expenses || 0) +
            Number(incident.property_damage || 0),
          0
        ).toLocaleString("en-IN")}`}
        detail="Based on recorded incident expenses"
        icon={FileText}
        tone="purple"
        trend="Insurance assessment"
      />

      {incidents.length > 0 ? (
        <div className="admin-chart">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={incidents.slice(0, 8).map(incident => ({
                incident: `#${incident.id}`,
                exposure:
                  Number(incident.medical_expenses || 0) +
                  Number(incident.property_damage || 0)
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="incident" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="exposure"
                name="Financial Exposure (₹)"
                fill="#6366f1"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p>No insurance incident records available.</p>
      )}
    </div>
  
    {/* Compliance Analytics */}
    <div className="admin-section-heading">
      <h3>Compliance Monitoring</h3>
      <p>Policy verification and compliance activity</p>
    </div>

    <div className="panel admin-modern-panel">
      <div className="panel-header">
        <div>
          <h2>Compliance Records</h2>
          <p>Total recorded compliance events</p>
        </div>
        <ShieldCheck size={22} />
      </div>

      <h2 className="admin-large-number">
        {complianceEvents.length}
      </h2>
      <p>Compliance events received from safety alerts</p>
    </div>
  
 
{/* Compliance Heatmap */}
<div className="compliance-heatmap-container">
  <p>Zone-wise safety policy compliance based on recorded events.</p>

  <div className="compliance-heatmap-grid">
    {complianceHeatmapData.map((item) => {
      const approvedPercent = item.total
        ? Math.round((item.approved / item.total) * 100)
        : 0;
const status =
  item.approved === item.total
    ? "compliant"
    : item.rejected === item.total
    ? "non-compliant"
    : "partial";
      return (
        <div
          className={`compliance-heatmap-card ${status}`}
          key={item.zone}
        >
          <h4>{item.zone}</h4>

          <div className="compliance-heatmap-score">
            {approvedPercent}%
          </div>

          <p>Total Records: {item.total}</p>
          <p>Approved Reviews: {item.approved}</p>
          <p>Pending Reviews: {item.pending}</p>
          <p>Rejected Reviews: {item.rejected}</p>
        </div>
      );
    })}
  </div>

  <div className="compliance-heatmap-legend">
    <span>🟢 All Reviews Approved</span>
    <span>🟡 Pending Review</span>
    <span>🔴 Rejected Review</span>
  </div>
</div>

  </section>
)

 : activePage === "Projects" ? (
  <section className="page-content">
  <div className="section-heading">
    <button
      className="primary-button"
      onClick={() => setShowProjectForm(true)}
    >
      <Plus size={17} /> Add Project
    </button>
  </div>

    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>All Projects</h2>
          <p>Construction project overview</p>
        </div>

        <span>{projects.length} Projects</span>
      </div>

      {projectLoading ? (
        <p className="empty-state">Loading projects...</p>
      ) : projectError ? (
        <p className="empty-state">{projectError}</p>
      ) : projects.length === 0 ? (
        <p className="empty-state">
          No projects found. Add a project to get started.
        </p>
      ) : (
        projects.map((project) => (
          <div className="table-toolbar" key={project.id}>
            <div>
              <strong>{project.project_name}</strong>

              <p>
                {project.site_location}
                {" · "}
                {project.project_manager || "Manager not assigned"}
              </p>

              <p>
                Start: {project.start_date || "Not set"}
                {" · "}
                End: {project.end_date || "Not set"}
              </p>
            </div>

            <span className="risk-label medium">
              {project.status}
            </span>
          </div>
        ))
      )}
    </div>
  </section>
) : null}


          <footer className="page-footer">
            <span>BuildSafe AI · Construction Risk Intelligence</span>
            <span>
              <i className="live-dot" /> Initial frontend prototype · Sample data
            </span>
          </footer>
        </div>
      </main>

      {notice && (
        <div className="toast">
          <CheckCircle2 size={18} />
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={16} />
          </button>
        </div>
      )}


{/* Hazard Modal */}
{showModal && (
  <div
    className="modal-backdrop"
    onClick={() => setShowModal(false)}
  >
    <form
      className="hazard-modal"
      onSubmit={addHazard}
      onClick={e => e.stopPropagation()}
    >
      <div className="modal-heading">
        <div>
          <span className="modal-icon">
            <AlertTriangle size={20} />
          </span>
          <h2>Report a Site Hazard</h2>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={() => setShowModal(false)}
        >
          <X size={18} />
        </button>
      </div>

      <p className="modal-description">
        Record an unsafe condition for risk review.
      </p>

      <label>
        Hazard description
        <input
          required
          value={newHazard.title}
          onChange={e =>
            setNewHazard({
              ...newHazard,
              title: e.target.value
            })
          }
          placeholder="e.g. Missing guardrail on Level 2"
        />
      </label>

      <label>
        Construction site
        <select
          value={newHazard.site}
          onChange={e =>
            setNewHazard({
              ...newHazard,
              site: e.target.value
            })
          }
        >
          <option>Skyline Tower</option>
          <option>Riverside Complex</option>
          <option>Westfield Plaza</option>
        </select>
      </label>

      <label>
        Category
        <select
          value={newHazard.category}
          onChange={e =>
            setNewHazard({
              ...newHazard,
              category: e.target.value
            })
          }
        >
          <option>General Safety</option>
          <option>Fall Protection</option>
          <option>Electrical</option>
          <option>Equipment</option>
          <option>Environmental</option>
          <option>Emergency Access</option>
        </select>
      </label>

      <label>
        Severity
        <select
          value={newHazard.severity}
          onChange={e =>
            setNewHazard({
              ...newHazard,
              severity: e.target.value
            })
          }
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
      </label>

      <div className="modal-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => setShowModal(false)}
        >
          Cancel
        </button>

        <button className="primary-button" type="submit">
          <Plus size={17} /> Save hazard
        </button>
      </div>
    </form>
  </div>
)}

{/* Add Project Modal */}
{showProjectForm && (
  <div
    className="modal-backdrop"
    onClick={() => setShowProjectForm(false)}
  >
    <form
      className="hazard-modal"
      onSubmit={handleCreateProject}
      onClick={e => e.stopPropagation()}
    >
      <div className="modal-heading">
        <div>
          <span className="modal-icon">
            <Plus size={20} />
          </span>
          <h2>Add New Project</h2>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={() => setShowProjectForm(false)}
        >
          <X size={18} />
        </button>
      </div>

      <p className="modal-description">
        Enter construction project details.
      </p>

      <label>
        Project Name
        <input
          required
          value={newProject.project_name}
          onChange={e =>
            setNewProject({
              ...newProject,
              project_name: e.target.value
            })
          }
          placeholder="Enter project name"
        />
      </label>

      <label>
        Site Location
        <input
          required
          value={newProject.site_location}
          onChange={e =>
            setNewProject({
              ...newProject,
              site_location: e.target.value
            })
          }
          placeholder="Enter site location"
        />
      </label>

      <label>
        Project Manager
        <input
          value={newProject.project_manager}
          onChange={e =>
            setNewProject({
              ...newProject,
              project_manager: e.target.value
            })
          }
          placeholder="Enter manager name"
        />
      </label>

      <label>
        Start Date
        <input
          type="date"
          value={newProject.start_date}
          onChange={e =>
            setNewProject({
              ...newProject,
              start_date: e.target.value
            })
          }
        />
      </label>

      <label>
        End Date
        <input
          type="date"
          value={newProject.end_date}
          onChange={e =>
            setNewProject({
              ...newProject,
              end_date: e.target.value
            })
          }
        />
      </label>

      <label>
        Project Status
        <select
          value={newProject.status}
          onChange={e =>
            setNewProject({
              ...newProject,
              status: e.target.value
            })
          }
        >
          <option>Planning</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>On Hold</option>
        </select>
      </label>

      <label>
        Description
        <textarea
          value={newProject.description}
          onChange={e =>
            setNewProject({
              ...newProject,
              description: e.target.value
            })
          }
          placeholder="Enter project description"
        />
      </label>

      <div className="modal-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => setShowProjectForm(false)}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="primary-button"
        >
          <Plus size={17} /> Save Project
        </button>
      </div>
    </form>
  </div>
)}


{/* Premium Insurance Report Popup */}
{selectedIncident && (
  <div
    className="modal-backdrop insurance-backdrop"
    onClick={() => {
      setSelectedIncident(null);
      setInsuranceReport(null);
      setReportError("");
    }}
  >
    <div
      className="hazard-modal insurance-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="insurance-header">
        <div className="insurance-title-group">
          <span className="insurance-main-icon">
            <FileText size={24} />
          </span>
          <div>
            <span className="insurance-eyebrow">
              BUILDSAFE AI • INSURANCE AGENT
            </span>
            <h2>Insurance Report</h2>
            <p>Incident assessment and financial summary</p>
          </div>
        </div>

        <button
          type="button"
          className="insurance-close"
          onClick={() => {
            setSelectedIncident(null);
            setInsuranceReport(null);
            setReportError("");
          }}
        >
          <X size={19} />
        </button>
      </div>

      <div className="insurance-content">
        {reportLoading && (
          <p className="insurance-message">
            Generating insurance report...
          </p>
        )}

        {reportError && (
          <p className="insurance-error">{reportError}</p>
        )}

        {insuranceReport && (
          <>
            <div className="insurance-report-top">
              <div>
                <span className="insurance-label">REPORT ID</span>
                <h3>
                  #{insuranceReport.event_id || insuranceReport.incident_id}
                </h3>
              </div>
              <span className="insurance-status">
                <span className="status-dot"></span>
                Report Generated
              </span>
            </div>

            <div className="insurance-exposure">
              <div>
                <span>Estimated Financial Exposure</span>
                <h2>
                  ₹{Number(
                    insuranceReport.exposure || 0
                  ).toLocaleString("en-IN")}
                </h2>
                <small>Incident financial assessment</small>
              </div>
              <div className="exposure-icon">
                <FileText size={25} />
              </div>
            </div>

            <div className="insurance-section-heading">
              <h3>Incident Information</h3>
              <span>Incident details</span>
            </div>

            <div className="insurance-info-grid">
              <div className="insurance-info-card">
                <span>Incident ID</span>
                <strong>{insuranceReport.incident_id}</strong>
              </div>

              <div className="insurance-info-card">
                <span>Event ID</span>
                <strong>{insuranceReport.event_id || "N/A"}</strong>
              </div>

              <div className="insurance-info-card">
                <span>Incident Type</span>
                <strong>{insuranceReport.incident_type || "N/A"}</strong>
              </div>

              <div className="insurance-info-card">
                <span>Severity</span>
                <strong
                  className={`insurance-severity ${
                    insuranceReport.severity?.toLowerCase() || ""
                  }`}
                >
                  {insuranceReport.severity || "N/A"}
                </strong>
              </div>
            </div>

            <div className="insurance-section-heading">
              <h3>Evidence & Verification</h3>
              <span>Supporting information</span>
            </div>

            <div className="insurance-evidence-card">
              <div className="evidence-file-icon">
                <FileText size={20} />
              </div>
              <div className="evidence-file-info">
                <strong>Incident Evidence</strong>
                <span>
                  {insuranceReport.evidence || "No evidence available"}
                </span>
              </div>
            </div>

            <div className="insurance-verification">
              <span>Verification Required</span>
              <strong
                className={
                  insuranceReport.verification_required
                    ? "verification-needed"
                    : "verification-complete"
                }
              >
                {insuranceReport.verification_required ? "Yes" : "No"}
              </strong>
            </div>
          </>
        )}
      </div>

      <div className="insurance-footer">
        <span className="insurance-footer-note">
          BuildSafe AI • Insurance Management
        </span>

        <div className="insurance-footer-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSelectedIncident(null);
              setInsuranceReport(null);
              setReportError("");
            }}
          >
            Close
          </button>

          <button
            type="button"
            className="insurance-download-btn"
            onClick={() => window.print()}
            disabled={!insuranceReport || reportLoading}
          >
            <FileText size={16} />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  </div>
)}

    </div>
  );
}

function MetricCard({ title, value, detail, icon: Icon, tone, trend }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <span className={`metric-icon ${tone}`}>
          <Icon size={19} />
        </span>
      </div>

      <div className="metric-value">{value}</div>
      <div className="metric-detail">{detail}</div>

      <div className="metric-trend">
        <TrendingUp size={14} /> {trend}
      </div>
    </div>
  );
}

function HazardTable({ hazards, onStatusChange }) {
  return (
    <div className="table-scroll">
      <table className="hazard-table">
        <thead>
          <tr>
            <th>HAZARD</th>
            <th>SITE / PROJECT</th>
            <th>SEVERITY</th>
            <th>RISK SCORE</th>
            <th>REPORTED</th>
            <th>STATUS</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {hazards.map((h) => (
            <tr key={h.id}>
              <td>
                <div className="hazard-title">
                  <span
                    className={`hazard-symbol ${severityClass(h.severity)}`}
                  >
                    <AlertTriangle size={15} />
                  </span>
                  <span>
                    <strong>{h.title}</strong>
                    <small>{h.category}</small>
                  </span>
                </div>
              </td>

              <td>
                <span className="site-name">{h.site}</span>
              </td>

              <td>
                <span
                  className={`severity-badge ${severityClass(h.severity)}`}
                >
                  <i />
                  {h.severity}
                </span>
              </td>

              <td>
                <strong>
                  {h.riskScore ??
                    ({
                      Low: 25,
                      Medium: 50,
                      High: 75,
                      Critical: 100,
                    }[h.severity] ?? 50)}
                </strong>
              </td>

              <td className="date-cell">{h.date}</td>

              <td>
                <span className={`status-badge ${statusClass(h.status)}`}>
                  {h.status}
                </span>
              </td>

              <td>
                <select
                  aria-label={`Update ${h.title} status`}
                  className="status-select"
                  value={h.status}
                  onChange={(e) =>
                    onStatusChange(h.id, e.target.value)
                  }
                >
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
