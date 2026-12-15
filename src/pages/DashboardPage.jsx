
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
  Users
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function DashboardPage() {
  const { user } = useAuth();

  const role = user?.role || "student";
  const fullName = user?.full_name || user?.fullName || "User";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* PAGE HEADER */}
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

          <button className="btn btn-secondary">
            <Bell size={16} />
            Notifications
          </button>
        </div>
      </div>

      {role === "teacher"
        ? <TeacherDashboard />
        : <StudentDashboard />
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

function StudentDashboard() {
  return (
    <>
      <div className="stats-grid">

        <StatCard label="Current Class" value="Not Assigned" icon={School} />
        <StatCard label="Enrolled Subjects" value="0" icon={BookOpen} />
        <StatCard label="Overall Average" value="—" icon={TrendingUp} />
        <StatCard label="Examinations Taken" value="0" icon={Award} />

      </div>

      <div className="two-col-grid">

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Subjects</h3>
            <BookOpen size={20} />
          </div>

          <div className="card-padded">
            <EmptyState
              icon={BookOpen}
              title="No subjects available"
              description="Your enrolled subjects will appear here once you are assigned to a class."
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Academic Information</h3>
          </div>

          <div className="card-padded">
            <InfoRow
              icon={GraduationCap}
              label="Student Status"
              value="Registered"
            />

            <InfoRow
              icon={School}
              label="Assigned Class"
              value="Pending"
            />

            <InfoRow
              icon={CalendarDays}
              label="Academic Session"
              value="Not Set"
            />
          </div>
        </div>

      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Examination Results</h3>

          <Link to="/results" className="btn btn-secondary">
            View Results
          </Link>
        </div>

        <div className="card-padded">
          <EmptyState
            icon={Award}
            title="No examination results"
            description="Your examination scores and grades will appear here when published."
          />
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
        alignItems: "center"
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
        {value}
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
      padding: "14px 0",
      borderBottom: "1px solid var(--border-strong)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Icon size={19} color="var(--primary-500)" />
        <span style={{ fontSize: "0.87rem" }}>{label}</span>
      </div>

      <strong style={{ fontSize: "0.85rem" }}>
        {value}
      </strong>
    </div>
  );
}
