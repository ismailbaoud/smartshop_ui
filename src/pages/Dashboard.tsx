// Dashboard Page Component

import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Role } from "../types/enums";
import { ROUTES } from "../constants/routes";
import "./Dashboard.css";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isClient, logout, loading } = useAuth();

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
            <span className={`role-badge ${user.role.toLowerCase()}`}>
              {user.role}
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
        {isAdmin() && (
          <div className="dashboard-section">
            <h2>Admin Features</h2>
            <div className="feature-grid">
              <div className="feature-card">
                <h3>👥 Clients</h3>
                <p>Manage client accounts and loyalty levels</p>
              </div>
              <div className="feature-card">
                <h3>📦 Products</h3>
                <p>Add, edit, and manage product inventory</p>
              </div>
              <div className="feature-card">
                <h3>🛍️ Orders</h3>
                <p>View and process all orders</p>
              </div>
              <div className="feature-card">
                <h3>💳 Payments</h3>
                <p>Track and manage payments</p>
              </div>
              <div className="feature-card">
                <h3>🎟️ Promo Codes</h3>
                <p>Create and manage promotional codes</p>
              </div>
            </div>
          </div>
        )}

        {isClient() && (
          <div className="dashboard-section">
            <h2>Client Features</h2>
            <div className="feature-grid">
              <div className="feature-card">
                <h3>📦 Browse Products</h3>
                <p>View available products and inventory</p>
              </div>
              <div className="feature-card">
                <h3>🛍️ My Orders</h3>
                <p>View your order history</p>
              </div>
              <div className="feature-card">
                <h3>🏆 Loyalty Status</h3>
                <p>Check your loyalty level and benefits</p>
              </div>
            </div>
          </div>
        )}

        <div className="dashboard-info">
          <h3>🚀 Getting Started</h3>
          <p>
            This is your SmartShop dashboard. Use the navigation menu to access
            different features based on your role.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
