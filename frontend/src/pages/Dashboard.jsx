import { useEffect, useState } from "react";
import { getDashboardStats } from "../api/borrow";
import Navbar from "../components/Navbar";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getDashboardStats();
      setDashboard(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard overview stats.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="loading-spinner">Loading dashboard...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="login-error">⚠️ {error}</div>
          <button
            className="btn-search"
            style={{ marginTop: "15px" }}
            onClick={loadDashboard}
          >
            Retry Loading
          </button>
        </div>
      </>
    );
  }

  const stats = [
    {
      icon: "📚",
      label: "Total Books",
      value: dashboard?.totalBooks ?? 0,
      colorClass: "stat-card-blue",
    },
    {
      icon: "✅",
      label: "Available Books",
      value: dashboard?.availableBooks ?? 0,
      colorClass: "stat-card-green",
    },
    {
      icon: "📖",
      label: "Borrowed Books",
      value: dashboard?.borrowedBooks ?? 0,
      colorClass: "stat-card-amber",
    },
    {
      icon: "👥",
      label: "Total Users",
      value: dashboard?.totalUsers ?? 0,
      colorClass: "stat-card-purple",
    },
    {
      icon: "🔄",
      label: "Active Loans",
      value: dashboard?.activeLoans ?? 0,
      colorClass: "stat-card-teal",
    },
    {
      icon: "⚠️",
      label: "Overdue Loans",
      value: dashboard?.overdueLoans ?? 0,
      colorClass: "stat-card-red",
    },
    {
      icon: "💵",
      label: "Total Fines",
      value: dashboard?.totalFines ?? 0,
      colorClass: "stat-card-indigo",
    },
    {
      icon: "⏳",
      label: "Pending Fines",
      value: dashboard?.pendingFines ?? 0,
      colorClass: "stat-card-orange",
    },
  ];

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div className="page-header">
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here is a summary of the library ecosystem metrics.</p>
        </div>

        <div className="dashboard-grid stagger-children" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`stat-card ${stat.colorClass}`}
              style={{
                padding: "25px",
                borderRadius: "12px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
                transition: "transform 0.2s, box-shadow 0.2s",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div className="stat-card-icon" style={{ fontSize: "2.5rem", marginBottom: "15px" }}>{stat.icon}</div>
              <div className="stat-card-value" style={{ fontSize: "2.2rem", fontWeight: "bold", margin: "10px 0" }}>{stat.value}</div>
              <div className="stat-card-label" style={{ fontSize: "1rem", color: "#666", textTransform: "uppercase", letterSpacing: "1px" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default Dashboard;