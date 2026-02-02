// Dashboard Page Component

import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ROUTES } from "../constants/routes";
import "./Dashboard.css";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isClient, logout, loading } = useAuth();

  // Redirect users to their role-specific dashboard
  useEffect(() => {
    if (user) {
      if (isAdmin()) {
        navigate("/admin", { replace: true });
      } else if (isClient()) {
        navigate(ROUTES.CLIENT_DASHBOARD, { replace: true });
      }
    }
  }, [user, isAdmin, isClient, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.LOGIN);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Show loading while user data is being fetched
  if (!user) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // If admin or client, don't render this page (will redirect)
  if (isAdmin() || isClient()) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Redirecting to your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div>
            <h1>Welcome to SmartShop Dashboard</h1>
            <p>
              Hello, <strong>{user.userName}</strong>!
            </p>
            <span
              className={`role-badge ${user.role?.toLowerCase() || "user"}`}
            >
              {user.role || "User"}
            </span>
          </div>
          <button
            onClick={handleLogout}
            disabled={loading}
            style={{
              padding: "10px 20px",
              backgroundColor: "#e74c3c",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "14px",
              fontWeight: "600",
              opacity: loading ? 0.7 : 1,
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = "#c0392b";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#e74c3c";
            }}
          >
            {loading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-info">
          <h3>🚀 Welcome to SmartShop</h3>
          <p>
            You are being redirected to your dashboard. If you are not
            redirected automatically, please contact support.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
