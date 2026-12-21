import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bugs, setBugs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [triagingBug, setTriagingBug] = useState(null);
  const [triageResults, setTriageResults] = useState({});
  const [expandedTriage, setExpandedTriage] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

useEffect(() => {
  // Dashboard analytics
  fetch("http://127.0.0.1:8000/dashboard")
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
  fetch("http://127.0.0.1:8000/bugs")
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
    }, []);

    const handleSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);

  const newBug = {
    title: formData.get("title"),
    description: formData.get("description"),
    stack_trace: formData.get("stack_trace"),
  };

  try {
    const response = await fetch("http://127.0.0.1:8000/bugs", {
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
    const analyticsResponse = await fetch("http://127.0.0.1:8000/dashboard");
    const analyticsData = await analyticsResponse.json();
    setAnalytics(analyticsData);

  } catch (err) {
    alert(err.message);
  }
};
    if (loading) return <h2>Loading Dashboard...</h2>;

    if (error) return <h2>Error: {error}</h2>;

    const handleTriage = async (bugId) => {
  setTriagingBug(bugId);

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/bugs/${bugId}/triage`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {
      throw new Error("AI Triage failed");
    }

    const data = await response.json();

    setBugs((prevBugs) =>
      prevBugs.map((bug) =>
        bug.id === bugId ? { ...bug, ...data } : bug
      )
    );
     setTriageResults((prev) => ({
  ...prev,
  [bugId]: data
   }));
    setExpandedTriage((prev) => ({
  ...prev,
  [bugId]: true
}));

  } catch (err) {
    alert(err.message);
  } finally {
    setTriagingBug(null);
  }
};   
          const handleStatusChange = async (bugId, currentStatus) => {
  const newStatus = currentStatus === "Resolved" ? "Open" : "Resolved";

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/bugs/${bugId}/status`,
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
      "http://127.0.0.1:8000/dashboard"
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
      `http://127.0.0.1:8000/bugs/${bugId}`,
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
      "http://127.0.0.1:8000/dashboard"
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

   return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">OpsFlow<span>.</span></h2>
        <p className="menu-title">MENU</p>

        <nav>
          <a className="active">▦ Dashboard</a>
          <a>🐞 Bug Reports</a>
          <a>🤖 AI Triage</a>
          <a>👥 Teams</a>
          <a>📊 Analytics</a>
        </nav>

        <div className="sidebar-bottom">
          <a>⚙ Settings</a>
          <a>❓ Help & Support</a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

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
    {filteredBugs.map((bug) => (
      <div className="bug-item" key={bug.id}>
        <div>
          <h4>{bug.title}</h4>
          <p>{bug.description}</p>
        </div>

        <div className="bug-details">
          <span>{bug.severity || "Not assigned"}</span>
          <span>{bug.status || "Open"}</span>
          <button onClick={() => {
    if (triageResults[bug.id]) {
      setExpandedTriage((prev) => ({
        ...prev,
        [bug.id]: !prev[bug.id]
      }));
    } else {
      handleTriage(bug.id);
    }
  }}

  disabled={triagingBug === bug.id}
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
        </section>

      </main>
    </div>
  );
}

export default App;

