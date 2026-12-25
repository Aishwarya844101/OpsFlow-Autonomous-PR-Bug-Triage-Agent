import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "https://opsflow-backend-hxyq.onrender.com";
function App() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bugs, setBugs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [triagingBug, setTriagingBug] = useState(null);
  const [triageResults, setTriageResults] = useState({});
  const [rootCauseResults, setRootCauseResults] = useState({});
  const [fixPatchResults, setFixPatchResults] = useState({});
  const [expandedFixPatch, setExpandedFixPatch] = useState({});
  const [fixPatchLoading, setFixPatchLoading] = useState(null);
  const [expandedRootCause, setExpandedRootCause] = useState({});
  const [rootCauseLoading, setRootCauseLoading] = useState(null);
  const [expandedTriage, setExpandedTriage] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const bugsPerPage = 5;
  const [activePage, setActivePage] = useState("Dashboard");
  const [adminName, setAdminName] = useState("");
const [adminEmail, setAdminEmail] = useState("");
const [settingsMessage, setSettingsMessage] = useState("");
const [settingsError, setSettingsError] = useState("");
const [settingsLoading, setSettingsLoading] = useState(false);
const [faqSearch, setFaqSearch] = useState("");
const [supportName, setSupportName] = useState("");
const [supportEmail, setSupportEmail] = useState("");
const [supportSubject, setSupportSubject] = useState("");
const [supportMessage, setSupportMessage] = useState("");
const [supportStatus, setSupportStatus] = useState("");
const [supportLoading, setSupportLoading] = useState(false);
const [supportRequests, setSupportRequests] = useState([]);
const [supportRequestsLoading, setSupportRequestsLoading] = useState(false);
const [githubIssues, setGithubIssues] = useState([]);
const [githubLoading, setGithubLoading] = useState(false);
const [approvals, setApprovals] = useState([]);
const [approvalLoading, setApprovalLoading] = useState(null);
const [approvalMessage, setApprovalMessage] = useState({});

  
const submitSupportRequest = async (e) => {
  e.preventDefault();

  setSupportStatus("");
  setSupportLoading(true);

  try {
    const response = await fetch(
      `${API_BASE_URL}/support-requests`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: supportName,
          email: supportEmail,
          subject: supportSubject,
          message: supportMessage,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to submit support request.");
    }

    setSupportStatus("Support request submitted successfully!");

    setSupportName("");
    setSupportEmail("");
    setSupportSubject("");
    setSupportMessage("");
  } catch (err) {
    setSupportStatus(err.message);
  } finally {
    setSupportLoading(false);
  }
};

const fetchSupportRequests = async () => {
  setSupportRequestsLoading(true);

  try {
    const response = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/support-requests"
    );

    if (!response.ok) {
      throw new Error("Failed to fetch support requests.");
    }

    const data = await response.json();
    setSupportRequests(data);
  } catch (err) {
    console.error(err.message);
  } finally {
    setSupportRequestsLoading(false);
  }
};

const fetchGithubIssues = async () => {
  setGithubLoading(true);

  try {
    const response = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/github/issues"
    );

    if (!response.ok) {
      throw new Error("Failed to fetch GitHub issues.");
    }

    const data = await response.json();
    setGithubIssues(data);
  } catch (err) {
    console.error(err.message);
  } finally {
    setGithubLoading(false);
  }
};

useEffect(() => {
  // Dashboard analytics
  fetch("https://opsflow-backend-hxyq.onrender.com/dashboard")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      return response.json();
    })
    .then((data) => {
      setAnalytics(data);
      setLoading(false);
    })
    .catch((err) => {
      setError(err.message);
      setLoading(false);
    });

  // Recent bug reports
  fetch("https://opsflow-backend-hxyq.onrender.com/bugs")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch bugs");
      }
      return response.json();
    })
    .then((data) => {
      setBugs(data.bugs);
    })
    .catch((err) => {
      console.error("Error fetching bugs:", err);
    });

    // Admin settings
fetch("https://opsflow-backend-hxyq.onrender.com/admin-settings")
  .then((response) => {
    if (!response.ok) {
      throw new Error("Failed to fetch admin settings");
    }
    return response.json();
  })
  .then((data) => {
    if (data.name) {
      setAdminName(data.name);
      setAdminEmail(data.email);
    }
  })
  .catch((err) => {
    console.error("Error fetching admin settings:", err);
  });
    }, []);

useEffect(() => {
  if (activePage === "Help & Support") {
    fetchSupportRequests();
  }
}, [activePage]);

useEffect(() => {
  if (activePage === "GitHub Issues") {
    fetchGithubIssues();
  }
}, [activePage]);

useEffect(() => {
  if (activePage === "AI Triage") {
    fetchApprovals();
  }
}, [activePage]);

  const saveAdminSettings = async () => {
  setSettingsLoading(true);
  setSettingsMessage("");
  setSettingsError("");

  try {
    const response = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/admin-settings",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: adminName,
          email: adminEmail,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to save settings");
    }

    setSettingsMessage("Admin settings saved successfully!");
    setAdminName(data.name);
    setAdminEmail(data.email);
  } catch (err) {
    setSettingsError(err.message);
  } finally {
    setSettingsLoading(false);
  }
};


  const handleSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);

  const newBug = {
    title: formData.get("title"),
    description: formData.get("description"),
    stack_trace: formData.get("stack_trace"),
  };

  try {
    const response = await fetch("https://opsflow-backend-hxyq.onrender.com/bugs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newBug),
    });

    if (!response.ok) {
      throw new Error("Failed to create bug");
    }

    const data = await response.json();

    setBugs((prevBugs) => [data, ...prevBugs]);
    setShowForm(false);

    // Refresh dashboard analytics
    const analyticsResponse = await fetch("https://opsflow-backend-hxyq.onrender.com/dashboard");
    const analyticsData = await analyticsResponse.json();
    setAnalytics(analyticsData);

  } catch (err) {
    alert(err.message);
  }
};
    if (loading) return <h2>Loading Dashboard...</h2>;

    if (error) return <h2>Error: {error}</h2>;

    const handleTriage = async (bugId) => {
  if (triagingBug !== null) return;

  setTriagingBug(bugId);

  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/bugs/${bugId}/triage`,
      { method: "POST" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "AI Triage failed");
    }

    const analysis = data.ai_analysis;

    setBugs((prevBugs) =>
      prevBugs.map((bug) =>
        bug.id === bugId
          ? { ...bug, ...analysis }
          : bug
      )
    );

    setTriageResults((prev) => ({
      ...prev,
      [bugId]: analysis,
    }));

    setExpandedTriage((prev) => ({
      ...prev,
      [bugId]: true,
    }));

  } catch (err) {
    alert(err.message);
  } finally {
    setTriagingBug(null);
  }
};  

const handleRootCause = async (bugId) => {
  setRootCauseLoading(bugId);

  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/bugs/${bugId}/root-cause`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to analyze root cause.");
    }

    const data = await response.json();

    setRootCauseResults((prev) => ({
      ...prev,
      [bugId]: data,
    }));

  } catch (err) {
    alert(err.message);
  } finally {
    setRootCauseLoading(null);
  }
};

const handleGenerateFix = async (bugId) => {
  setFixPatchLoading(bugId);

  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/bugs/${bugId}/generate-fix`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to generate fix patch.");
    }

    const data = await response.json();

    setFixPatchResults((prev) => ({
      ...prev,
      [bugId]: data,
    }));

    const approvalResponse = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/approvals",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bug_id: bugId,
          patch: data.patch,
        }),
      }
    );

    if (!approvalResponse.ok) {
      throw new Error("Failed to create approval request.");
    }

    const approvalData = await approvalResponse.json();

    setApprovals((prev) => [...prev, approvalData]);

    setApprovalMessage((prev) => ({
      ...prev,
      [bugId]: "Approval request submitted successfully!",
    }));

  } catch (err) {
    alert(err.message);
  } finally {
    setFixPatchLoading(null);
  }
};

const fetchApprovals = async () => {
  try {
    const response = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/approvals"
    );

    if (!response.ok) {
      throw new Error("Failed to fetch approvals.");
    }

    const data = await response.json();
    setApprovals(data);

  } catch (err) {
    console.error(err.message);
  }
};

const handleReviewApproval = async (approvalId, status) => {
  setApprovalLoading(approvalId);

  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/approvals/${approvalId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: status,
          reviewed_by: adminName || "Admin",
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update approval.");
    }

    const updatedApproval = await response.json();

    setApprovals((prev) =>
      prev.map((approval) =>
        approval.id === approvalId ? updatedApproval : approval
      )
    );

  } catch (err) {
    alert(err.message);
  } finally {
    setApprovalLoading(null);
  }
};

const handleCreateDraftPR = async (approvalId) => {
  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/github/create-draft-pr/${approvalId}`,
      {
        method: "POST"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to create Draft PR");
    }

    alert("Draft PR created successfully!");

    window.open(data.pr_url, "_blank");

  } catch (err) {
    alert(err.message);
  }
};

  const handleStatusChange = async (bugId, currentStatus) => {
  const newStatus = currentStatus === "Resolved" ? "Open" : "Resolved";

  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/bugs/${bugId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update bug status");
    }

    setBugs((prevBugs) =>
      prevBugs.map((bug) =>
        bug.id === bugId ? { ...bug, status: newStatus } : bug
      )
    );

    const analyticsResponse = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/dashboard"
    );
    const analyticsData = await analyticsResponse.json();
    setAnalytics(analyticsData);

  } catch (err) {
    alert(err.message);
  }
};  
   const handleDeleteBug = async (bugId) => {
  if (!window.confirm("Are you sure you want to delete this bug?")) {
    return;
  }

  try {
    const response = await fetch(
      `https://opsflow-backend-hxyq.onrender.com/bugs/${bugId}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete bug");
    }

    setBugs((prevBugs) =>
      prevBugs.filter((bug) => bug.id !== bugId)
    );

    const analyticsResponse = await fetch(
      "https://opsflow-backend-hxyq.onrender.com/dashboard"
    );
    const analyticsData = await analyticsResponse.json();
    setAnalytics(analyticsData);

  } catch (err) {
    alert(err.message);
  }
}; 
   const filteredBugs = bugs.filter((bug) => {
  const matchesSearch =
    bug.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bug.description.toLowerCase().includes(searchTerm.toLowerCase());

  const matchesStatus =
    statusFilter === "All" || bug.status === statusFilter;

  const matchesSeverity =
    severityFilter === "All" ||
    (bug.severity || "").toLowerCase() === severityFilter;

  
   const matchesPriority =
  priorityFilter === "All" ||
  (bug.priority || "").trim().toLowerCase() ===
    priorityFilter.trim().toLowerCase();
  return (
    matchesSearch &&
    matchesStatus &&
    matchesSeverity &&
    matchesPriority
  );
});
  const indexOfLastBug = currentPage * bugsPerPage;
const indexOfFirstBug = indexOfLastBug - bugsPerPage;

const currentBugs = filteredBugs.slice(
  indexOfFirstBug,
  indexOfLastBug
);

const totalPages = Math.ceil(filteredBugs.length / bugsPerPage);

   return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">OpsFlow<span>.</span></h2>
        <p className="menu-title">MENU</p>

        <nav>
  <a
    className={activePage === "Dashboard" ? "active" : ""}
    onClick={() => setActivePage("Dashboard")}
  >
    ▦ Dashboard
  </a>

  <a
  className={activePage === "GitHub Issues" ? "active" : ""}
  onClick={() => setActivePage("GitHub Issues")}
>
  ◈ GitHub Issues
</a>


  <a
    className={activePage === "Bug Reports" ? "active" : ""}
    onClick={() => setActivePage("Bug Reports")}
  >
    🐞 Bug Reports
  </a>

  <a
    className={activePage === "AI Triage" ? "active" : ""}
    onClick={() => setActivePage("AI Triage")}
  >
    🤖 AI Triage
  </a>

  <a
    className={activePage === "Teams" ? "active" : ""}
    onClick={() => setActivePage("Teams")}
  >
    👥 Teams
  </a>

  <a
    className={activePage === "Analytics" ? "active" : ""}
    onClick={() => setActivePage("Analytics")}
  >
    📊 Analytics
  </a>
</nav>

        <div className="sidebar-bottom">
  <a
    className={activePage === "Settings" ? "active" : ""}
    onClick={() => setActivePage("Settings")}
  >
    ⚙ Settings
  </a>

  <a
    className={activePage === "Help & Support" ? "active" : ""}
    onClick={() => setActivePage("Help & Support")}
  >
    ❓ Help & Support
  </a>
</div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
{/*dashboard page content */}
{activePage === "Dashboard" && (
  <>

        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's what's happening with your bugs.</p>
          </div>

          <div className="profile">
            <div className="avatar">A</div>
            <span>Admin</span>
          </div>
        </header>

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <p>Total Bugs</p>
            <h2>{analytics.total_bugs}</h2>
            <span>All reported bugs</span>
          </div>

          <div className="stat-card">
            <p>Open Bugs</p>
            <h2>{analytics.open_bugs}</h2>
            <span>Needs attention</span>
          </div>

          <div className="stat-card">
            <p>Resolved Bugs</p>
            <h2>{analytics.resolved_bugs}</h2>
            <span>Successfully resolved</span>
          </div>

          <div className="stat-card">
            <p>Critical Bugs</p>
            <h2>{analytics.severity_distribution.critical}</h2>
            <span>High-risk issues</span>
          </div>

        </section>

        {/* Analytics */}
        <section className="analytics-grid">

          <div className="panel">
            <h3>Severity Distribution</h3>
            <p className="subtitle">Bugs categorized by severity</p>

            <div className="severity-item">
            <span>Critical</span>
            <div className="progress">
       <div
             className="bar critical"
             style={{
             width: `${analytics.total_bugs ? (analytics.severity_distribution.critical / analytics.total_bugs) * 100 : 0}%`
            }}
         ></div>
        </div>
        <b>{analytics.severity_distribution.critical}</b>
      </div>

<div className="severity-item">
  <span>High</span>
  <div className="progress">
    <div
      className="bar high"
      style={{
        width: `${analytics.total_bugs ? (analytics.severity_distribution.high / analytics.total_bugs) * 100 : 0}%`
      }}
    ></div>
  </div>
  <b>{analytics.severity_distribution.high}</b>
</div>

<div className="severity-item">
  <span>Medium</span>
  <div className="progress">
    <div
      className="bar medium"
      style={{
        width: `${analytics.total_bugs ? (analytics.severity_distribution.medium / analytics.total_bugs) * 100 : 0}%`
      }}
    ></div>
  </div>
  <b>{analytics.severity_distribution.medium}</b>
</div>

<div className="severity-item">
  <span>Low</span>
  <div className="progress">
    <div
      className="bar low"
      style={{
        width: `${analytics.total_bugs ? (analytics.severity_distribution.low / analytics.total_bugs) * 100 : 0}%`
      }}
    ></div>
  </div>
  <b>{analytics.severity_distribution.low}</b>
</div>
          </div>

          <div className="panel">
            <h3>Team Distribution</h3>
            <p className="subtitle">Bugs assigned to each team</p>

            <div className="team-item">
  <span>Backend</span>
  <b>{analytics.team_distribution.Backend}</b>
</div>

<div className="team-item">
  <span>Frontend</span>
  <b>{analytics.team_distribution.Frontend}</b>
</div>

<div className="team-item">
  <span>Database</span>
  <b>{analytics.team_distribution.Database}</b>
</div>

<div className="team-item">
  <span>DevOps</span>
  <b>{analytics.team_distribution.DevOps}</b>
</div>
          </div>

        </section>

        {/* Recent Bugs */}
        <section className="panel recent-bugs">

      {showForm && (
  <form className="bug-form" onSubmit={handleSubmit}>
    <input
      type="text"
      name="title"
      placeholder="Bug Title"
      required
    />

    <textarea
      name="description"
      placeholder="Bug Description"
      required
    />

    <textarea
      name="stack_trace"
      placeholder="Stack Trace (Optional)"
    />

    <button type="submit">
      Submit Bug
    </button>
  </form>
)}
          <div className="table-header">
            <div>
              <h3>Recent Bug Reports</h3>
              <p className="subtitle">Track and manage reported bugs</p>
            </div>
             <input
                type="text"
                placeholder="Search bugs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
                 <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
  className="status-filter"
>
  <option value="All">All Status</option>
  <option value="Open">Open</option>
  <option value="Resolved">Resolved</option>
</select>  
         <select
  value={priorityFilter}
  onChange={(e) => setPriorityFilter(e.target.value)}
  className="status-filter"
>
  <option value="All">All Priority</option>
  <option value="P1">P1</option>
  <option value="P2">P2</option>
  <option value="P3">P3</option>
</select>
         <select
  value={severityFilter}
  onChange={(e) => setSeverityFilter(e.target.value)}
  className="status-filter"
>
  <option value="All">All Severity</option>
  <option value="critical">Critical</option>
  <option value="high">High</option>
  <option value="medium">Medium</option>
  <option value="low">Low</option>
</select>
  
            <button onClick={() => setShowForm(!showForm)}>
              {showForm ? "Cancel" : "+ New Bug"}
            </button>
          </div>

          
          {bugs.length === 0 ? (
  <p className="empty-message">No bug reports found.</p>
) : (
  <div className="bugs-list">
    {currentBugs.map((bug) => (
      <div className="bug-item" key={bug.id}>
        <div>
          <h4>{bug.title}</h4>
          <p>{bug.description}</p>
        </div>

        <div className="bug-details">
          <span className={`severity-badge ${(bug.severity || "").toLowerCase()}`}>
  {bug.severity || "Not assigned"}
</span>
 <span className={`priority-badge ${(bug.priority || "").toLowerCase()}`}>
  {bug.priority || "Not assigned"}
</span>
          <span>{bug.status || "Open"}</span>
         <button
  type="button"
  onClick={() => {
    if (triagingBug !== null) return;
     console.log("Bug Title:", bug.title);
     console.log("Bug ID:", bug.id);
     console.log("Bug ID Type:", typeof bug.id);

    if (triageResults[bug.id]) {
      setExpandedTriage((prev) => ({
        ...prev,
        [bug.id]: !prev[bug.id],
      }));
    } else {
      handleTriage(bug.id);
    }
  }}
  disabled={triagingBug !== null}
>
  {triagingBug === bug.id
    ? "Analyzing..."
    : expandedTriage[bug.id]
    ? "Hide Analysis"
    : "AI Triage"}
</button>

<button
  onClick={() => handleStatusChange(bug.id, bug.status)}
>
  {bug.status === "Resolved" ? "Reopen Bug" : "Resolve Bug"}
</button>
  <button
  onClick={() => handleDeleteBug(bug.id)}
>
  Delete Bug
</button>
        </div>
         {triageResults[bug.id] && expandedTriage[bug.id] && (
  <div className="ai-results">
    <h4>AI Analysis Results</h4>

    <p><b>Category:</b> {bug.category}</p>
    <p><b>Priority:</b> {bug.priority}</p>
    <p><b>Suggested Team:</b> {bug.suggested_team}</p>
    <p><b>Suggested Role:</b> {bug.suggested_role}</p>

    <p><b>Fix Suggestions:</b></p>
    <ul>
      {bug.fix_suggestions?.map((suggestion, index) => (
        <li key={index}>{suggestion}</li>
      ))}
    </ul>
  </div>
)}
      </div>
    ))}
  </div>
)}
     {totalPages > 1 && (
  <div className="pagination">
    <button
      onClick={() => setCurrentPage((prev) => prev - 1)}
      disabled={currentPage === 1}
    >
      Previous
    </button>

    <span>
      Page {currentPage} of {totalPages}
    </span>

    <button
      onClick={() => setCurrentPage((prev) => prev + 1)}
      disabled={currentPage === totalPages}
    >
      Next
    </button>
  </div>
)}

        </section>
          </>
)}

{/*Github issues page */}
{activePage === "GitHub Issues" && (
  <>
    <header className="topbar">
      <div>
        <h1>GitHub Issues</h1>
        <p>Issues fetched from your GitHub repository.</p>
      </div>
    </header>

    <div className="panel">
      <h3>Repository Issues</h3>

      {githubLoading ? (
        <p>Loading GitHub issues...</p>
      ) : githubIssues.length === 0 ? (
        <p>No GitHub issues found.</p>
      ) : (
        githubIssues.map((issue) => (
          <div
            key={issue.id}
            style={{
              padding: "15px",
              marginTop: "15px",
              border: "1px solid #ddd",
              borderRadius: "8px",
            }}
          >
            <h4>#{issue.number} - {issue.title}</h4>
            <p>{issue.description || "No description provided."}</p>
            <p><strong>Status:</strong> {issue.state}</p>
            <a href={issue.url} target="_blank" rel="noreferrer">
              View on GitHub
            </a>
          </div>
        ))
      )}
    </div>
  </>
)}

{/* Bug Reports Page */}
{activePage === "Bug Reports" && (
  <section className="page-content">
    <h1>Bug Reports</h1>
    <p>View and manage all reported bugs.</p>

    <div className="bug-report-header">
      <h3>Total Bugs: {bugs.length}</h3>
      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? "Cancel" : "+ New Bug"}
      </button>
    </div>

    {showForm && (
      <form className="bug-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Bug Title"
          required
        />
        <textarea
          name="description"
          placeholder="Bug Description"
          required
        />
        <textarea
          name="stack_trace"
          placeholder="Stack Trace (Optional)"
        />
        <button type="submit">Submit Bug</button>
      </form>
    )}

    <div className="bugs-list">
      {bugs.length === 0 ? (
        <p className="empty-message">No bug reports found.</p>
      ) : (
        bugs.map((bug) => (
          <div className="bug-item" key={bug.id}>
            <div>
              <h4>{bug.title}</h4>
              <p>{bug.description}</p>
            </div>

            <div className="bug-details">
              <span>{bug.severity || "Not assigned"}</span>
              <span>{bug.priority || "Not assigned"}</span>
              <span>{bug.status || "Open"}</span>

              <button
                onClick={() =>
                  handleStatusChange(bug.id, bug.status)
                }
              >
                {bug.status === "Resolved"
                  ? "Reopen Bug"
                  : "Resolve Bug"}
              </button>

              <button onClick={() => handleDeleteBug(bug.id)}>
                Delete Bug
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  </section>
)}

{/* AI Triage Page */}
{activePage === "AI Triage" && (
  <section className="page-content">
    <h1>AI Triage</h1>
    <p>Analyze bugs using Gemini AI.</p>

    <div className="bug-report-header">
      <h3>
        Pending Analysis:{" "}
        {bugs.filter((bug) => !triageResults[bug.id]).length}
      </h3>
    </div>

    {bugs.length === 0 ? (
      <p className="empty-message">No bugs available for analysis.</p>
    ) : (
      <div className="bugs-list">
        {bugs.map((bug) => (
          <div className="bug-item" key={bug.id}>
            <div>
              <h4>{bug.title}</h4>
              <p>{bug.description}</p>
            </div>

            <div className="bug-details">
              <button
                type="button"
                onClick={() => {
                  if (triagingBug !== null) return;

                  if (triageResults[bug.id]) {
                    setExpandedTriage((prev) => ({
                      ...prev,
                      [bug.id]: !prev[bug.id],
                    }));
                  } else {
                    handleTriage(bug.id);
                  }
                }}
                disabled={triagingBug !== null}
              >
                {triagingBug === bug.id
                  ? "Analyzing..."
                  : expandedTriage[bug.id]
                  ? "Hide Analysis"
                  : triageResults[bug.id]
                  ? "View Analysis"
                  : "AI Triage"}
              </button>

            <button
  type="button"
  onClick={() => {
    if (rootCauseResults[bug.id]) {
      setExpandedRootCause((prev) => ({
        ...prev,
        [bug.id]: !prev[bug.id],
      }));
    } else {
      handleRootCause(bug.id);
    }
  }}
  disabled={rootCauseLoading !== null}
>
  {rootCauseLoading === bug.id
    ? "Analyzing..."
    : expandedRootCause[bug.id]
    ? "Hide Root Cause"
    : rootCauseResults[bug.id]
    ? "View Root Cause"
    : "Root Cause Analysis"}
              </button>

              <button
  type="button"
  onClick={() => {
    if (fixPatchResults[bug.id]) {
      setExpandedFixPatch((prev) => ({
        ...prev,
        [bug.id]: !prev[bug.id],
      }));
    } else {
      handleGenerateFix(bug.id);
    }
  }}
  disabled={fixPatchLoading !== null}
>
  {fixPatchLoading === bug.id
    ? "Generating Fix..."
    : expandedFixPatch[bug.id]
    ? "Hide Fix Patch"
    : fixPatchResults[bug.id]
    ? "View Fix Patch"
    : "Generate Fix Patch"}
               </button>

            </div>

            {triageResults[bug.id] && expandedTriage[bug.id] && (
              <div className="ai-results">
                <h4>AI Analysis Results</h4>
                <p><b>Category:</b> {bug.category || "Unknown"}</p>
                <p><b>Priority:</b> {bug.priority || "Unknown"}</p>
                <p><b>Severity:</b> {bug.severity || "Unknown"}</p>
                <p><b>Suggested Team:</b> {bug.suggested_team || "Unknown"}</p>
                <p><b>Suggested Role:</b> {bug.suggested_role || "Unknown"}</p>

                <p><b>Fix Suggestions:</b></p>
                <ul>
                  {bug.fix_suggestions?.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}

            {rootCauseResults[bug.id] && expandedRootCause[bug.id] && (
  <div className="ai-results">
    <h4>AI Root Cause Analysis</h4>

    <p>
      <b>Root Cause:</b>{" "}
      {rootCauseResults[bug.id].root_cause}
    </p>

    <p>
      <b>Reasoning:</b>{" "}
      {rootCauseResults[bug.id].reasoning}
    </p>

    <p>
      <b>Confidence:</b>{" "}
      {rootCauseResults[bug.id].confidence}
    </p>
  </div>
            )}

           {fixPatchResults[bug.id] && expandedFixPatch[bug.id] && (
  <div className="ai-results">
    <h4>AI Generated Fix Patch</h4>

    <p>
      <b>Fix Explanation:</b>{" "}
      {fixPatchResults[bug.id].fix_explanation}
    </p>

    <p><b>Suggested Code Patch:</b></p>

    <pre style={{ whiteSpace: "pre-wrap", overflowX: "auto" }}>
      {fixPatchResults[bug.id].patch}
    </pre>

    <p><b>Status:</b> Suggested Fix (Not Verified)</p>
  </div>
             )}
             
             

{approvals
  .filter((approval) => approval.bug_id === bug.id)
  .map((approval) => (
    <div className="ai-results" key={approval.id}>
      <h4>Human Approval Workflow</h4>

      <p>
        <b>Approval Status:</b> {approval.status}
      </p>

      {approval.status === "Pending" && (
        <>
          <button
            type="button"
            disabled={approvalLoading !== null}
            onClick={() =>
              handleReviewApproval(approval.id, "Approved")
            }
          >
            {approvalLoading === approval.id
              ? "Updating..."
              : "Approve"}
          </button>

          <button
            type="button"
            disabled={approvalLoading !== null}
            onClick={() =>
              handleReviewApproval(approval.id, "Rejected")
            }
          >
            Reject
          </button>
        </>
      )}

      {approval.reviewed_by && (
        <p>
          <b>Reviewed By:</b> {approval.reviewed_by}
        </p>
      )}

      {approval.status === "Approved" && (
        <button
          type="button"
          onClick={() => handleCreateDraftPR(approval.id)}
        >
          Create Draft PR
        </button>
      )}
    </div>
  ))}
          </div>
        ))}
      </div>
    )}
  </section>
)} 

     



{/* Teams Page */}
{activePage === "Teams" && (
  <section className="page-content">
    <h1>Teams</h1>
    <p>Manage bug assignments across development teams.</p>

    <div className="stats-grid">
      {["Backend", "Frontend", "Database", "DevOps"].map((team) => {
        const teamBugs = bugs.filter(
          (bug) => bug.suggested_team === team
        );

        return (
          <div className="stat-card" key={team}>
            <p>{team} Team</p>
            <h2>{teamBugs.length}</h2>
            <span>Assigned Bugs</span>
          </div>
        );
      })}
    </div>

    <h2 style={{ marginTop: "30px" }}>Team Bug Assignments</h2>

    {["Backend", "Frontend", "Database", "DevOps"].map((team) => {
      const teamBugs = bugs.filter(
        (bug) => bug.suggested_team === team
      );

      return (
        <div className="panel" key={team} style={{ marginTop: "20px" }}>
          <h3>{team} Team</h3>

          {teamBugs.length === 0 ? (
            <p>No bugs assigned to this team.</p>
          ) : (
            teamBugs.map((bug) => (
              <div className="bug-item" key={bug.id}>
                <div>
                  <h4>{bug.title}</h4>
                  <p>{bug.description}</p>
                </div>

                <div className="bug-details">
                  <span>{bug.priority || "Not assigned"}</span>
                  <span>{bug.status || "Open"}</span>
                </div>
              </div>
            ))
          )}
        </div>
      );
    })}
  </section>
)}

{/* Analytics Page */}
{activePage === "Analytics" && (
  <section className="page-content">
    <h1>Analytics</h1>
    <p>Overview of bug statistics and performance.</p>

    <div className="stats-grid">
      <div className="stat-card">
        <p>Total Bugs</p>
        <h2>{analytics.total_bugs}</h2>
        <span>All reported bugs</span>
      </div>

      <div className="stat-card">
        <p>Open Bugs</p>
        <h2>{analytics.open_bugs}</h2>
        <span>Needs attention</span>
      </div>

      <div className="stat-card">
        <p>Resolved Bugs</p>
        <h2>{analytics.resolved_bugs}</h2>
        <span>Successfully resolved</span>
      </div>

      <div className="stat-card">
        <p>Critical Bugs</p>
        <h2>{analytics.severity_distribution.critical}</h2>
        <span>High-risk issues</span>
      </div>
    </div>

    <div className="analytics-grid" style={{ marginTop: "25px" }}>
      <div className="panel">
        <h3>Severity Distribution</h3>
        <p className="subtitle">Bugs by severity</p>

        {["critical", "high", "medium", "low"].map((level) => (
          <div className="severity-item" key={level}>
            <span>{level.charAt(0).toUpperCase() + level.slice(1)}</span>

            <div className="progress">
              <div
                className={`bar ${level}`}
                style={{
                  width: `${
                    analytics.total_bugs
                      ? (analytics.severity_distribution[level] /
                          analytics.total_bugs) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>

            <b>{analytics.severity_distribution[level]}</b>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3>Team Distribution</h3>
        <p className="subtitle">Bugs assigned to each team</p>

        {["Backend", "Frontend", "Database", "DevOps"].map((team) => (
          <div className="team-item" key={team}>
            <span>{team}</span>
            <b>{analytics.team_distribution[team]}</b>
          </div>
        ))}
      </div>
    </div>
  </section>
)}

{/* settings page */}
{activePage === "Settings" && (
  <section className="page-content">
    <h1>Settings</h1>
    <p>Manage your OpsFlow application settings.</p>

    <div className="panel">
      <h3>Account Information</h3>

      <div className="team-item">
        <span>Admin Name</span>
        <input
          type="text"
          value={adminName}
          onChange={(e) => setAdminName(e.target.value)}
          placeholder="Enter admin name"
        />
      </div>

      <div className="team-item">
        <span>Email</span>
        <input
          type="email"
          value={adminEmail}
          onChange={(e) => setAdminEmail(e.target.value)}
          placeholder="Enter admin email"
        />
      </div>

      <div className="team-item">
        <span>Role</span>
        <b>Administrator</b>
      </div>

      <button
        onClick={saveAdminSettings}
        disabled={settingsLoading}
      >
        {settingsLoading ? "Saving..." : "Save Settings"}
      </button>

      {settingsMessage && (
        <p style={{ color: "green" }}>{settingsMessage}</p>
      )}

      {settingsError && (
        <p style={{ color: "red" }}>{settingsError}</p>
      )}
    </div>

    <div className="panel" style={{ marginTop: "20px" }}>
      <h3>Application Information</h3>

      <div className="team-item">
        <span>Application Name</span>
        <b>OpsFlow</b>
      </div>

      <div className="team-item">
        <span>Version</span>
        <b>1.0.0</b>
      </div>
    </div>
  </section>
)}


{/* Help & Support Page */}
{activePage === "Help & Support" && (
  <section className="page-content">
    <h1>Help & Support</h1>
    <p>Find answers and learn how to use OpsFlow.</p>

    {/* FAQ Search */}
    <div className="panel">
      <h3>Search FAQs</h3>

      <input
        type="text"
        placeholder="Search by keyword (Bug, Status, Settings...)"
        value={faqSearch}
        onChange={(e) => setFaqSearch(e.target.value)}
      />
    </div>

    {/* FAQ Results */}
    {[
      {
        question: "How to Report a Bug?",
        answer:
          "Go to Bug Reports and click on New Bug to submit a bug report."
      },
      {
        question: "How to Analyze a Bug?",
        answer:
          "Open AI Triage and click Analyze to get AI-powered bug analysis."
      },
      {
        question: "How to Track Bug Status?",
        answer:
          "Visit Bug Reports to check whether a bug is Open or Resolved."
      },
      {
        question: "How to Manage Admin Settings?",
        answer:
          "Go to Settings, update your Admin Name or Email and click Save Settings."
      },
      {
        question: "What is AI Triage?",
        answer:
          "AI Triage analyzes bug reports and suggests category, severity, priority, fix suggestions, team and developer role."
      },
      {
        question: "How to Delete a Bug Report?",
        answer:
          "Open Bug Reports, find the bug and click the Delete button."
      }
    ]
      .filter((faq) => {
        const search = faqSearch.trim().toLowerCase();

        return (
          faq.question.toLowerCase().includes(search) ||
          faq.answer.toLowerCase().includes(search)
        );
      })
      .map((faq, index) => (
        <div
          className="panel"
          style={{ marginTop: "20px" }}
          key={index}
        >
          <h3>{faq.question}</h3>
          <p>{faq.answer}</p>
        </div>
      ))}

    {/* No Results Message */}
    {[
      "How to Report a Bug?",
      "How to Analyze a Bug?",
      "How to Track Bug Status?",
      "How to Manage Admin Settings?",
      "What is AI Triage?",
      "How to Delete a Bug Report?"
    ].every((question) => {
      const search = faqSearch.trim().toLowerCase();

      return !question.toLowerCase().includes(search);
    }) &&
      faqSearch.trim() !== "" && (
        <div className="panel" style={{ marginTop: "20px" }}>
          <p>No results found. Try another keyword.</p>
        </div>
      )}

    
    {/* Support Section */}
<div className="panel" style={{ marginTop: "20px" }}>
  <h3>Contact Support</h3>

  <form className="support-form" onSubmit={submitSupportRequest}>
    <div className="form-group">
      <label>Name</label>
      <input
        type="text"
        value={supportName}
        onChange={(e) => setSupportName(e.target.value)}
        placeholder="Enter your name"
        required
      />
    </div>

    <div className="form-group">
      <label>Email</label>
      <input
        type="email"
        value={supportEmail}
        onChange={(e) => setSupportEmail(e.target.value)}
        placeholder="Enter your email"
        required
      />
    </div>

    <div className="form-group">
      <label>Subject</label>
      <input
        type="text"
        value={supportSubject}
        onChange={(e) => setSupportSubject(e.target.value)}
        placeholder="Enter subject"
        required
      />
    </div>

    <div className="form-group">
      <label>Message</label>
      <textarea
        value={supportMessage}
        onChange={(e) => setSupportMessage(e.target.value)}
        placeholder="Describe your issue..."
        required
      />
    </div>

    <button type="submit" disabled={supportLoading}>
      {supportLoading ? "Submitting..." : "Submit Request"}
    </button>

    {supportStatus && <p>{supportStatus}</p>}
  </form>
</div>

{/* Submitted Support Requests */}
<div className="panel" style={{ marginTop: "20px" }}>
  <h3>Submitted Support Requests</h3>

  {supportRequestsLoading ? (
    <p>Loading support requests...</p>
  ) : supportRequests.length === 0 ? (
    <p>No support requests found.</p>
  ) : (
    supportRequests.map((request) => (
      <div
        key={request.id}
        style={{
          padding: "15px",
          marginTop: "15px",
          border: "1px solid #ddd",
          borderRadius: "8px",
        }}
      >
        <h4>{request.subject}</h4>
        <p><strong>Name:</strong> {request.name}</p>
        <p><strong>Email:</strong> {request.email}</p>
        <p><strong>Message:</strong> {request.message}</p>
        <p><strong>Status:</strong> {request.status}</p>
      </div>
    ))
  )}
</div>

  </section>
)}



 </main>
    </div>
  );
}

export default App;

