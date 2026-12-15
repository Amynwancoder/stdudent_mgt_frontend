
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  GraduationCap,
  UserCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "student",
    department: "",
    qualification: "",
    guardianName: "",
    guardianPhone: "",
  });

  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRoleChange = (role) => {
    setForm((prev) => ({
      ...prev,
      role,
    }));

    setNotice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setNotice("");

    if (!form.fullName.trim() || !form.email.trim() || !form.password) {
      setNotice("Please complete all required fields.");
      return;
    }

    if (form.password.length < 8) {
      setNotice("Password must contain at least 8 characters.");
      return;
    }

    if (
      form.role === "teacher" &&
      (!form.department.trim() || !form.qualification.trim())
    ) {
      setNotice("Please enter your department and qualification.");
      return;
    }

    if (
      form.role === "student" &&
      (!form.guardianName.trim() || !form.guardianPhone.trim())
    ) {
      setNotice("Please enter your guardian's name and phone number.");
      return;
    }

    setLoading(true);

    try {
      const user = await register({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
      });

      navigate("/dashboard", {
        replace: true,
        state: {
          role: user.role,
          fullName: user.full_name || user.fullName || form.fullName.trim(),
        },
      });
    } catch (error) {
      console.error("Registration error:", error);

      setNotice(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">

      {/* LEFT HERO SECTION */}
      <div className="auth-hero">

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 12
        }}>
          <div className="brand-mark">LA</div>

          <div>
            <div style={{
              fontWeight: 700,
              fontSize: "1.1rem"
            }}>
              Lumina Academy
            </div>

            <div style={{
              fontSize: "0.78rem",
              color: "#a5b4fc",
              letterSpacing: "0.05em",
              textTransform: "uppercase"
            }}>
              Portal Registration
            </div>
          </div>
        </div>

        <div style={{
          maxWidth: 460,
          position: "relative",
          zIndex: 1
        }}>
          <h1 style={{
            fontSize: "2.35rem",
            lineHeight: 1.15,
            fontWeight: 800,
            marginBottom: 16
          }}>
            Join the digital campus workspace.
          </h1>

          <p style={{
            color: "#cbd5e1",
            fontSize: "1rem",
            lineHeight: 1.65
          }}>
            Register as a student to inspect your enrolled
            subjects and examination grades, or as a teacher
            to manage class rosters and scores.
          </p>
        </div>

        <div style={{
          fontSize: "0.84rem",
          color: "#c7d2fe",
          position: "relative",
          zIndex: 1
        }}>
          TECH4YOUTH Full-Stack Capstone • Project 2
        </div>

      </div>

      {/* RIGHT REGISTRATION SECTION */}
      <div className="auth-panel">

        <div className="auth-card" style={{
          maxWidth: 500
        }}>

          <div style={{ marginBottom: 20 }}>
            <h2 style={{
              fontSize: "1.45rem",
              fontWeight: 800
            }}>
              Create Account
            </h2>

            <p style={{
              color: "var(--text-muted)",
              fontSize: "0.88rem",
              marginTop: 4
            }}>
              Select your role and complete your profile details.
            </p>
          </div>

          {/* NOTIFICATION */}
          {notice && (
            <div style={{
              padding: 12,
              marginBottom: 16,
              borderRadius: 10,
              background: "#fee2e2",
              color: "#b91c1c",
              fontSize: "0.85rem"
            }}>
              {notice}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14
            }}
          >

            {/* ROLE SELECTION */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10
            }}>

              {[
                {
                  id: "student",
                  label: "Student",
                  icon: GraduationCap
                },
                {
                  id: "teacher",
                  label: "Teacher",
                  icon: UserCheck
                }
              ].map((opt) => {
                const Icon = opt.icon;
                const active = form.role === opt.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleRoleChange(opt.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      padding: "12px",
                      borderRadius: 10,
                      border: `1.5px solid ${
                        active
                          ? "var(--primary-500)"
                          : "var(--border-strong)"
                      }`,
                      background: active
                        ? "var(--primary-50)"
                        : "var(--bg-surface)",
                      color: active
                        ? "var(--primary-600)"
                        : "var(--text-secondary)",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    <Icon size={18} />
                    {opt.label}
                  </button>
                );
              })}

            </div>

            {/* FULL NAME */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>

              <input
                id="reg-name"
                name="fullName"
                type="text"
                className="form-input"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </div>

            {/* EMAIL */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>

              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-input"
                placeholder="name@luminaacademy.edu"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>

              <input
                id="reg-password"
                name="password"
                type="password"
                className="form-input"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            {/* TEACHER FIELDS */}
            {form.role === "teacher" ? (

              <div className="form-grid">

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-dept">
                    Department
                  </label>

                  <input
                    id="reg-dept"
                    name="department"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Sciences"
                    value={form.department}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-qual">
                    Qualification
                  </label>

                  <input
                    id="reg-qual"
                    name="qualification"
                    type="text"
                    className="form-input"
                    placeholder="e.g. B.Sc. Education"
                    value={form.qualification}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

            ) : (

              /* STUDENT FIELDS */

              <div className="form-grid">

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-guardian">
                    Guardian Name
                  </label>

                  <input
                    id="reg-guardian"
                    name="guardianName"
                    type="text"
                    className="form-input"
                    placeholder="Parent or guardian"
                    value={form.guardianName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-phone">
                    Guardian Phone
                  </label>

                  <input
                    id="reg-phone"
                    name="guardianPhone"
                    type="tel"
                    className="form-input"
                    placeholder="08012345678"
                    value={form.guardianPhone}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                marginTop: 6,
                padding: "12px 16px",
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer"
              }}
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Account"
              }

              {!loading && <ArrowRight size={16} />}
            </button>

          </form>

          {/* LOGIN LINK */}
          <p style={{
            textAlign: "center",
            marginTop: 18,
            fontSize: "0.88rem",
            color: "var(--text-secondary)"
          }}>
            Already registered?{" "}

            <Link
              to="/login"
              style={{
                color: "var(--primary-500)",
                fontWeight: 600
              }}
            >
              Sign in here
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}
