
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  ClipboardList,
  GraduationCap,
  School,
  TrendingUp,
  CalendarDays,
  Bell,
  Clock,
  Users,
  UserCheck,
} from "lucide-react";

import ApiUrl from "../constants/ApiUrl";
import { useAuth } from "../context/AuthContext.jsx";

// ===================================
// MAIN DASHBOARD
// ===================================

export default function DashboardPage() {
  const { user } = useAuth();

  const role = user?.role || "student";
  const fullName = user?.full_name || user?.fullName || "User";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {fullName}
          </h1>

          <p className="page-subtitle">
            {role === "teacher"
              ? "Manage your classes, students and academic activities."
              : "Keep track of your classes, subjects and academic performance."}
          </p>
        </div>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 10
        }}>
          <span className="badge">
            {role === "teacher" ? "Teacher" : "Student"}
          </span>

          <button type="button" className="btn btn-secondary">
            <Bell size={16} />
            Notifications
          </button>
        </div>
      </div>

      {role === "teacher"
        ? <TeacherDashboard />
        : <StudentDashboard user={user} />
      }

    </div>
  );
}


// ===================================
// TEACHER DASHBOARD
// ===================================

function TeacherDashboard() {
  return (
    <>
      <div className="stats-grid">
        <StatCard label="Assigned Classes" value="0" icon={School} />
        <StatCard label="Total Students" value="0" icon={GraduationCap} />
        <StatCard label="Subjects Teaching" value="0" icon={BookOpen} />
        <StatCard label="Results Recorded" value="0" icon={Award} />
      </div>

      <div className="two-col-grid">

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Classes</h3>
            <School size={20} />
          </div>

          <div className="card-padded">
            <EmptyState
              icon={School}
              title="No classes assigned"
              description="Your assigned classes will appear here once the school administrator assigns them."
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
          </div>

          <div className="card-padded">
            <ActionLink
              icon={ClipboardList}
              title="Record Examination Results"
              description="Enter student examination scores"
              to="/results"
            />

            <ActionLink
              icon={Users}
              title="View Students"
              description="View your student records"
              to="/students"
            />

            <ActionLink
              icon={BookOpen}
              title="View Subjects"
              description="Check available subjects"
              to="/subjects"
            />
          </div>
        </div>

      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Academic Activities</h3>
        </div>

        <div className="card-padded">
          <EmptyState
            icon={Clock}
            title="No recent activities"
            description="Your recent teaching and examination activities will appear here."
          />
        </div>
      </div>
    </>
  );
}


// ===================================
// STUDENT DASHBOARD
// ===================================

function StudentDashboard({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      setError("Student account information is unavailable.");
      return;
    }

    setLoading(true);
    setError("");

    try {
     const response = await fetch(`${ApiUrl.STUDENT_DASHBOARD}/${user.id}/dashboard`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load student dashboard."
        );
      }

      setDashboard(result.data);

    } catch (err) {
      console.error("STUDENT DASHBOARD ERROR:", err);
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="card card-padded">
        <p>Loading your academic information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card card-padded">
        <p style={{ color: "var(--danger-text)" }}>{error}</p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={fetchDashboard}
          style={{ marginTop: 12 }}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const {
    student,
    statistics,
    subjects,
    recent_results
  } = dashboard;

  return (
    <>
      {/* STUDENT STATISTICS */}

      <div className="stats-grid">

        <StatCard
          label="Current Class"
          value={statistics.current_class}
          icon={School}
        />

        <StatCard
          label="Enrolled Subjects"
          value={statistics.enrolled_subjects}
          icon={BookOpen}
        />

        <StatCard
          label="Overall Average"
          value={
            statistics.overall_average !== null
              ? `${statistics.overall_average}%`
              : "—"
          }
          icon={TrendingUp}
        />

        <StatCard
          label="Examinations Taken"
          value={statistics.examinations_taken}
          icon={Award}
        />

      </div>


      {/* SUBJECTS AND STUDENT INFORMATION */}

      <div className="two-col-grid">

        {/* MY SUBJECTS */}

        <div className="card">

          <div className="card-header">
            <h3 className="card-title">My Subjects</h3>
            <BookOpen size={20} />
          </div>

          <div className="card-padded">

            {subjects.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No subjects available"
                description="Your subjects will appear here once your class has been assigned subjects."
              />
            ) : (
              <div>
                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 0",
                      borderBottom: "1px solid var(--border-strong)"
                    }}
                  >
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12
                    }}>
                      <div style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: "var(--bg-light, #f3f4f6)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <BookOpen
                          size={19}
                          color="var(--primary-500)"
                        />
                      </div>

                      <div>
                        <div style={{ fontWeight: 600 }}>
                          {subject.name}
                        </div>

                        <div style={{
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                          marginTop: 3
                        }}>
                          {subject.code || "Subject"}
                        </div>
                      </div>
                    </div>

                    <span className="badge">Enrolled</span>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>


        {/* ACADEMIC INFORMATION */}

        <div className="card">

          <div className="card-header">
            <h3 className="card-title">Academic Information</h3>
          </div>

          <div className="card-padded">

            <InfoRow
              icon={UserCheck}
              label="Student Code"
              value={student.student_code || "Not assigned"}
            />

            <InfoRow
              icon={GraduationCap}
              label="Student Status"
              value={student.enrollment_status || "Not enrolled"}
            />

            <InfoRow
              icon={School}
              label="Assigned Class"
              value={statistics.current_class}
            />

            <InfoRow
              icon={CalendarDays}
              label="Academic Session"
              value={student.academic_year || "Not set"}
            />

            <InfoRow
              icon={CalendarDays}
              label="Date Registered"
              value={
                student.created_at
                  ? new Date(student.created_at).toLocaleDateString()
                  : "—"
              }
            />

          </div>
        </div>

      </div>


      {/* RECENT RESULTS */}

      <div className="card">

        <div className="card-header">
          <h3 className="card-title">Recent Examination Results</h3>

          <Link to="/results" className="btn btn-secondary">
            View All Results
          </Link>
        </div>

        <div className="card-padded">

          {recent_results.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No examination results"
              description="Your examination scores and grades will appear here when results are recorded."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">

                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Term</th>
                    <th>Assessment</th>
                    <th>Score</th>
                    <th>Grade</th>
                  </tr>
                </thead>

                <tbody>
                  {recent_results.map((result) => {

                    const percentage = result.max_score
                      ? Math.round(
                          (Number(result.score) /
                            Number(result.max_score)) * 100
                        )
                      : 0;

                    return (
                      <tr key={result.id}>

                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {result.subject_name}
                          </div>

                          <small style={{
                            color: "var(--text-muted)"
                          }}>
                            {result.subject_code}
                          </small>
                        </td>

                        <td>{result.term}</td>

                        <td>{result.assessment_type}</td>

                        <td className="mono">
                          {result.score}/{result.max_score} ({percentage}%)
                        </td>

                        <td>
                          <span className="badge">
                            {result.grade || "Pending"}
                          </span>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

        </div>
      </div>

    </>
  );
}


// ===================================
// REUSABLE COMPONENTS
// ===================================

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="card stat-card">

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8
      }}>
        <span style={{
          color: "var(--text-secondary)",
          fontSize: "0.85rem"
        }}>
          {label}
        </span>

        <Icon size={21} color="var(--primary-500)" />
      </div>

      <h2 style={{
        fontSize: "1.5rem",
        fontWeight: 800,
        marginTop: 12
      }}>
        {value ?? "—"}
      </h2>

    </div>
  );
}


function EmptyState({ icon: Icon, title, description }) {
  return (
    <div style={{
      textAlign: "center",
      padding: "30px 15px"
    }}>
      <Icon
        size={35}
        color="var(--text-muted)"
        style={{ marginBottom: 12 }}
      />

      <h3 style={{ fontSize: "1rem", marginBottom: 7 }}>
        {title}
      </h3>

      <p style={{
        fontSize: "0.85rem",
        color: "var(--text-muted)",
        lineHeight: 1.6
      }}>
        {description}
      </p>
    </div>
  );
}


function ActionLink({ icon: Icon, title, description, to }) {
  return (
    <Link
      to={to}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "13px 0",
        borderBottom: "1px solid var(--border-strong)",
        textDecoration: "none",
        color: "inherit"
      }}
    >
      <Icon size={21} color="var(--primary-500)" />

      <div>
        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
          {title}
        </div>

        <div style={{
          fontSize: "0.78rem",
          color: "var(--text-muted)",
          marginTop: 4
        }}>
          {description}
        </div>
      </div>
    </Link>
  );
}


function InfoRow({ icon: Icon, label, value }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      padding: "14px 0",
      borderBottom: "1px solid var(--border-strong)"
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 10
      }}>
        <Icon size={19} color="var(--primary-500)" />

        <span style={{ fontSize: "0.87rem" }}>
          {label}
        </span>
      </div>

      <strong style={{
        fontSize: "0.85rem",
        textAlign: "right"
      }}>
        {value || "—"}
      </strong>
    </div>
  );
}
