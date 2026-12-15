
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ApiUrl from "../constants/ApiUrl";

export default function AdminRegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice("");
    setLoading(true);

    try {
      const response = await fetch(ApiUrl.ADMIN_REGISTER, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setNotice(data.message || "Admin registered successfully.");

      setForm({
        email: "",
        password: "",
      });

      setTimeout(() => navigate("/admin/login"), 1500);
    } catch (error) {
      setNotice(error.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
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
              Administrator Registration
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460, position: "relative", zIndex: 1 }}>
          <h1
            style={{
              fontSize: "2.35rem",
              lineHeight: 1.15,
              fontWeight: 800,
              marginBottom: 16,
            }}
          >
            Manage your school from one place.
          </h1>

          <p style={{ color: "#cbd5e1", lineHeight: 1.65 }}>
            Create your administrator account to manage students, teachers,
            classes and enrollments.
          </p>
        </div>

        <div style={{ fontSize: "0.84rem", color: "#c7d2fe" }}>
          TECH4YOUTH Full-Stack Capstone • Project 2
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card" style={{ maxWidth: 500 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.45rem", fontWeight: 800 }}>
              Admin Registration
            </h2>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.88rem",
                marginTop: 4,
              }}
            >
              Create your administrator account.
            </p>
          </div>

          {notice && (
            <div
              style={{
                padding: 12,
                marginBottom: 16,
                borderRadius: 10,
                background: "var(--primary-50)",
                color: "var(--primary-600)",
                fontSize: "0.85rem",
              }}
            >
              {notice}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div className="form-field">
              <label className="form-label" htmlFor="admin-email">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                className="form-input"
                placeholder="Enter admin email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="admin-password">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                className="form-input"
                placeholder="Create password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: 6, padding: "11px 16px" }}
            >
              {loading ? "Creating Account..." : "Create Admin Account"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              marginTop: 18,
              fontSize: "0.88rem",
              color: "var(--text-secondary)",
            }}
          >
            Already have an admin account?{" "}
            <Link
              to="/admin/login"
              style={{ color: "var(--primary-500)", fontWeight: 600 }}
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
