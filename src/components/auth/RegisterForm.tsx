import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ROUTES } from "../../constants/routes";
import { Role } from "../../types/enums";
import "./LoginForm.css";

const HERO_IMAGE_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDgRVUGLW590e4Y3w029JLrQ0AV55XE2V0GzGLr7FJh-XrwWBECeDCdm1Zi-fib4i2jvoorURj2fN3hFqTf1pRDhOfLFVGYBu2K9OUpS6hiFBfsMblLY2kSeT5Xk-JVwi2-rZBa8PXQDCmIR262k49mh-OCM3GFMtTdySE5h4XLN21JEYNRlJ-cKsGwgorzWDOg21t4obDtSJZpQNO0hoscidQVeXWg4qh9vMEnh8ikOdtiIStgsNOoPImGpk2ASGD0osddxhfHIAc";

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

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, navigate]);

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

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword((prev) => !prev);
  };

  const validateForm = (): boolean => {
    const errors = {
      userName: "",
      password: "",
      confirmPassword: "",
    };

    let isValid = true;
    const trimmedUsername = formData.userName.trim();

    if (!trimmedUsername) {
      errors.userName = "Username is required";
      isValid = false;
    } else if (trimmedUsername.length < 3) {
      errors.userName = "Username must be at least 3 characters";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
      isValid = false;
    }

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    clearAuthError();

    if (!validateForm()) {
      return;
    }

    try {
      await register({
        userName: formData.userName.trim(),
        password: formData.password,
        role: Role.CLIENT,
      });
    } catch (err) {
      console.error("Registration failed:", err);
    }
  };

  const handleLoginRedirect = () => {
    clearAuthError();
    navigate(ROUTES.LOGIN);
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
          <h1>Expand your distribution network.</h1>
          <p>
            Create a SmartShop account to onboard teams, manage partner orders,
            and synchronize inventory in real time.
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
                <p className="login-brand__tagline">Partner Onboarding</p>
              </div>
            </div>
            <div>
              <h1 className="login-card__title">Create your account</h1>
              <p className="login-card__subtitle">
                Set up secure access for your distribution team and start
                collaborating instantly.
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
                  aria-label="Dismiss registration error"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            )}

            <div
              className={`login-field${validationErrors.userName ? " has-error" : ""}`}
            >
              <div className="login-field__label">
                <label htmlFor="userName">Username</label>
              </div>
              <div className="login-field__control">
                <input
                  type="text"
                  id="userName"
                  name="userName"
                  value={formData.userName}
                  onChange={handleChange}
                  placeholder="e.g. alex.merchant"
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
              {validationErrors.userName && (
                <span className="login-field__error">
                  {validationErrors.userName}
                </span>
              )}
            </div>

            <div
              className={`login-field${validationErrors.password ? " has-error" : ""}`}
            >
              <div className="login-field__label">
                <label htmlFor="password">Password</label>
              </div>
              <div className="login-field__control">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Choose a secure password"
                  disabled={loading}
                  autoComplete="new-password"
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

            <div
              className={`login-field${validationErrors.confirmPassword ? " has-error" : ""}`}
            >
              <div className="login-field__label">
                <label htmlFor="confirmPassword">Confirm password</label>
              </div>
              <div className="login-field__control">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={toggleConfirmPasswordVisibility}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  disabled={loading}
                >
                  <span className="material-symbols-outlined">
                    {showConfirmPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
              {validationErrors.confirmPassword && (
                <span className="login-field__error">
                  {validationErrors.confirmPassword}
                </span>
              )}
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? (
                <>
                  <span className="login-button__spinner" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <footer className="login-card__footer">
            <span>
              Already have an account?{" "}
              <button
                type="button"
                onClick={handleLoginRedirect}
                disabled={loading}
              >
                Sign in here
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

export default RegisterForm;
