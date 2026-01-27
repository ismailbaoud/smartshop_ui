// Unauthorized Page Component

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import './Unauthorized.css';

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <div className="unauthorized-container">
      <div className="unauthorized-content">
        <div className="unauthorized-icon">
          <span>🚫</span>
        </div>

        <h1>403</h1>
        <h2>Access Denied</h2>

        <p className="unauthorized-message">
          Sorry, you don't have permission to access this page.
        </p>

        <p className="unauthorized-description">
          This area is restricted to users with specific roles. If you believe you should have access,
          please contact your administrator.
        </p>

        <div className="unauthorized-actions">
          <button onClick={handleGoBack} className="btn-secondary">
            Go Back
          </button>
          <button onClick={handleGoHome} className="btn-primary">
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
