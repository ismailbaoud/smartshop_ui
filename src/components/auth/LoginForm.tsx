// Login Form Component

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ROUTES } from "../../constants/routes";
import { Role } from "../../types/enums";
import "./LoginForm.css";

const HERO_IMAGE_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDgRVUGLW590e4Y3w029JLrQ0AV55XE2V0GzGLr7FJh-XrwWBECeDCdm1Zi-fib4i2jvoorURj2fN3hFqTf1pRDhOfLFVGYBu2K9OUpS6hiFBfsMblLY2kSeT5Xk-JVwi2-rZBa8PXQDCmIR262k49mh-OCM3GFMtTdySE5h4XLN21JEYNRlJ-cKsGwgorzWDOg21t4obDtSJZpQNO0hoscidQVeXWg4qh9vMEnh8ikOdtiIStgsNOoPImGpk2ASGD0osddxhfHIAc";
const LAST_USERNAME_KEY = "smartshop:last-login-username";

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user, loading, error, clearAuthError } =
    useAuth();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [validationErrors, setValidationErrors] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedUsername = window.localStorage.getItem(LAST_USERNAME_KEY);
    if (storedUsername) {
      setFormData((prev) => ({
        ...prev,
        username: storedUsername,
      }));
      setRememberDevice(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === Role.ADMIN) {
        navigate("/admin", { replace: true });
      } else if (user.role === Role.CLIENT) {
        navigate(ROUTES.CLIENT_DASHBOARD, { replace: true });
      } else {
        navigate(ROUTES.DASHBOARD, { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    return () => {
      clearAuthError();
    };
  }, [clearAuthError]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (validationErrors[name as keyof typeof validationErrors]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleRememberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRememberDevice(event.target.checked);
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const validateForm = (): boolean => {
    const errors = {
      username: "",
      password: "",
    };

    let isValid = true;
    const trimmedUsername = formData.username.trim();

    if (!trimmedUsername) {
      errors.username = "Username is required";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 3) {
      errors.password = "Password must be at least 3 characters";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    clearAuthError();

    if (!validateForm()) {
      return;
    }

    const trimmedUsername = formData.username.trim();

    try {
      await login({
        username: trimmedUsername,
        password: formData.password,
      });

      if (typeof window !== "undefined") {
        if (rememberDevice) {
          window.localStorage.setItem(LAST_USERNAME_KEY, trimmedUsername);
        } else {
          window.localStorage.removeItem(LAST_USERNAME_KEY);
        }
      }
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  const handleRegisterRedirect = () => {
    clearAuthError();
    navigate(ROUTES.REGISTER);
  };

  const handleErrorDismiss = () => {
    clearAuthError();
  };

  return (
    <div className="login-page">
      <section className="login-page__visual" aria-hidden="true">
        <div className="login-page__visual-card">
          <div
            className="login-page__visual-card-image"
            style={{ backgroundImage: `url(${HERO_IMAGE_URL})` }}
          />
        </div>
        <div className="login-page__visual-copy">
          <h1>Powering global hardware distribution.</h1>
          <p>
            Access the SmartShop dashboard to manage your inventory, orders, and
            logistics in real-time.
          </p>
        </div>
      </section>

      <section className="login-page__content">
        <div className="login-card">
          <header className="login-card__header">
            <div className="login-brand">
              <div className="login-brand__icon" aria-hidden="true">
                <svg
                  fill="none"
                  viewBox="0 0 48 48"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-hidden="true"
                >
                  <path
                    d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <div>
                <p className="login-brand__label">SmartShop</p>
                <p className="login-brand__tagline">Distribution Console</p>
              </div>
            </div>
            <div>
              <h1 className="login-card__title">Partner login</h1>
              <p className="login-card__subtitle">
                Enter your credentials to orchestrate orders, inventory, and
                logistics in real time.
              </p>
            </div>
          </header>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="login-form__error" role="alert">
                <span className="material-symbols-outlined login-form__error-icon">
                  error
                </span>
                <span>{error}</span>
                <button
                  type="button"
                  className="login-form__error-dismiss"
                  onClick={handleErrorDismiss}
                  aria-label="Dismiss authentication error"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            )}

            <div
              className={`login-field${validationErrors.username ? " has-error" : ""}`}
            >
              <div className="login-field__label">
                <label htmlFor="username">Username</label>
              </div>
              <div className="login-field__control">
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="e.g. alex.merchant"
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
              {validationErrors.username && (
                <span className="login-field__error">
                  {validationErrors.username}
                </span>
              )}
            </div>

            <div
              className={`login-field${validationErrors.password ? " has-error" : ""}`}
            >
              <div className="login-field__label">
                <label htmlFor="password">Password</label>
                <a href="mailto:support@smartshop.io">Forgot?</a>
              </div>
              <div className="login-field__control">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={loading}
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
              {validationErrors.password && (
                <span className="login-field__error">
                  {validationErrors.password}
                </span>
              )}
            </div>

            <label className="login-remember">
              <input
                type="checkbox"
                name="rememberDevice"
                checked={rememberDevice}
                onChange={handleRememberChange}
                disabled={loading}
              />
              <span>Remember this device</span>
            </label>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? (
                <>
                  <span className="login-button__spinner" aria-hidden="true" />
                  Authenticating...
                </>
              ) : (
                "Sign in to dashboard"
              )}
            </button>
          </form>

          <footer className="login-card__footer">
            <span>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={handleRegisterRedirect}
                disabled={loading}
              >
                Register here
              </button>
            </span>
            <div className="login-card__footer-links">
              <a href="mailto:support@smartshop.io">Contact Support</a>
              <a
                href="https://smartshop.io/privacy"
                target="_blank"
                rel="noreferrer"
              >
                Privacy Policy
              </a>
              <a
                href="https://smartshop.io/terms"
                target="_blank"
                rel="noreferrer"
              >
                Terms of Service
              </a>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};

export default LoginForm;
