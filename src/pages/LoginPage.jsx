
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};

    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      next.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      next.password = "Password is required.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;

    setSubmitting(true);

    try {
      const user = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      navigate("/dashboard", {
        replace: true,
        state: {
          role: user.role,
          fullName: user.full_name || user.fullName || "User",
        },
      });
    } catch (err) {
      setServerError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-hero">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="brand-mark">LA</div>

          <div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              Lumina Academy
            </div>

            <div
              style={{
                fontSize: "0.78rem",
                color: "#a5b4fc",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              Student Management & School Portal
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460, position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 12px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.1)",
              fontSize: "0.8rem",
              marginBottom: 18,
            }}
          >
            <Sparkles size={14} />
            Unified Academic Operations Platform
          </div>

          <h1
            style={{
              fontSize: "2.45rem",
              lineHeight: 1.15,
              fontWeight: 800,
              marginBottom: 16,
            }}
          >
            Manage students, classes, and results in one place.
          </h1>

          <p
            style={{
              color: "#cbd5e1",
              fontSize: "1rem",
              lineHeight: 1.65,
            }}
          >
            Built for administrators, teachers, and students to streamline
            enrollment tracking, subject scheduling, and examination scorecards.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: 24,
            fontSize: "0.85rem",
            color: "#c7d2fe",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={17} />
            Role-Based Access
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <GraduationCap size={17} />
            MySQL Database
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>
              Sign in to Portal
            </h2>

            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.9rem",
                marginTop: 4,
              }}
            >
              Enter your academic email and password to continue.
            </p>
          </div>

          {serverError && (
            <div
              style={{
                padding: 12,
                marginBottom: 16,
                borderRadius: 8,
                color: "#dc2626",
                background: "#fee2e2",
                fontSize: "0.88rem",
              }}
            >
              {serverError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>

              <input
                id="login-email"
                type="email"
                className={`form-input ${errors.email ? "has-error" : ""}`}
                placeholder="you@luminaacademy.edu"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors({ ...errors, email: "" });
                  setServerError("");
                }}
                autoComplete="email"
              />

              {errors.email && (
                <span className="field-error">{errors.email}</span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>

              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className={`form-input ${errors.password ? "has-error" : ""}`}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    setErrors({ ...errors, password: "" });
                    setServerError("");
                  }}
                  style={{ paddingRight: 42 }}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {errors.password && (
                <span className="field-error">{errors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ marginTop: 4, padding: "11px 16px" }}
            >
              {submitting ? "Signing in..." : "Sign In"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              marginTop: 20,
              fontSize: "0.88rem",
              color: "var(--text-secondary)",
            }}
          >
            New student or faculty member?{" "}
            <Link
              to="/register"
              style={{
                color: "var(--primary-500)",
                fontWeight: 600,
              }}
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
