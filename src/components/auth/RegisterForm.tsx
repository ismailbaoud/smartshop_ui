// Register Form Component

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ROUTES } from "../../constants/routes";
import { Role } from "../../types/enums";
import "./AuthForms.css";

const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading, error, clearAuthError } =
    useAuth();

  const [formData, setFormData] = useState({
    userName: "",
    password: "",
    confirmPassword: "",
  });

  const [validationErrors, setValidationErrors] = useState({
    userName: "",
    password: "",
    confirmPassword: "",
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, navigate]);

  // Clear errors when component unmounts
  useEffect(() => {
    return () => {
      clearAuthError();
    };
  }, [clearAuthError]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error for this field
    if (validationErrors[name as keyof typeof validationErrors]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = (): boolean => {
    const errors = {
      userName: "",
      password: "",
      confirmPassword: "",
    };

    let isValid = true;

    // Username validation
    if (!formData.userName.trim()) {
      errors.userName = "Username is required";
      isValid = false;
    } else if (formData.userName.length < 3) {
      errors.userName = "Username must be at least 3 characters";
      isValid = false;
    }

    // Password validation
    if (!formData.password) {
      errors.password = "Password is required";
      isValid = false;
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    clearAuthError();

    // Validate form
    if (!validateForm()) {
      return;
    }

    try {
      await register({
        userName: formData.userName,
        password: formData.password,
        role: Role.CLIENT, // Always register as CLIENT
      });

      // Navigation is handled by useEffect when isAuthenticated changes
    } catch (err) {
      console.error("Registration failed:", err);
    }
  };

  const handleLoginRedirect = () => {
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>SmartShop</h1>
          <h2>Register</h2>
          <p>Create your account to get started.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Display API errors */}
          {error && (
            <div className="error-message">
              <span>❌</span>
              <p>{error}</p>
            </div>
          )}

          {/* Username Field */}
          <div className="form-group">
            <label htmlFor="userName">
              Username <span className="required">*</span>
            </label>
            <input
              type="text"
              id="userName"
              name="userName"
              value={formData.userName}
              onChange={handleChange}
              className={validationErrors.userName ? "error" : ""}
              placeholder="Enter your username"
              disabled={loading}
              autoComplete="username"
            />
            {validationErrors.userName && (
              <span className="field-error">{validationErrors.userName}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">
              Password <span className="required">*</span>
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={validationErrors.password ? "error" : ""}
              placeholder="Enter your password (min. 6 characters)"
              disabled={loading}
              autoComplete="new-password"
            />
            {validationErrors.password && (
              <span className="field-error">{validationErrors.password}</span>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">
              Confirm Password <span className="required">*</span>
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={validationErrors.confirmPassword ? "error" : ""}
              placeholder="Confirm your password"
              disabled={loading}
              autoComplete="new-password"
            />
            {validationErrors.confirmPassword && (
              <span className="field-error">
                {validationErrors.confirmPassword}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating account...
              </>
            ) : (
              "Register"
            )}
          </button>

          {/* Login Link */}
          <div className="auth-footer">
            <p>
              Already have an account?{" "}
              <button
                type="button"
                className="link-button"
                onClick={handleLoginRedirect}
                disabled={loading}
              >
                Login here
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterForm;
