
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  ClipboardList,
  Award,
  UserCircle,
  ArrowUpRight,
  Settings,
} from "lucide-react";

const managementPages = [
  {
    title: "Manage Students",
    description: "View, register, update and manage student records.",
    path: "/students",
    icon: GraduationCap,
    color: "#2563eb",
  },
  {
    title: "Manage Teachers",
    description: "Manage teaching staff and their information.",
    path: "/teachers",
    icon: Users,
    color: "#0891b2",
  },
  {
    title: "Manage Classes",
    description: "Create classes, assign teachers and manage class details.",
    path: "/classes",
    icon: School,
    color: "#7c3aed",
  },
  {
    title: "Manage Subjects",
    description: "Create and manage the school's academic subjects.",
    path: "/subjects",
    icon: BookOpen,
    color: "#059669",
  },
  {
    title: "Student Enrollments",
    description: "Assign students to classes and manage enrollment records.",
    path: "/enrollments",
    icon: ClipboardList,
    color: "#d97706",
  },
  {
    title: "Manage Results",
    description: "Record, review and manage students' examination results.",
    path: "/results",
    icon: Award,
    color: "#db2777",
  },
  {
    title: "Admin Profile",
    description: "View and manage your account profile.",
    path: "/profile",
    icon: UserCircle,
    color: "#475569",
  },
];

export default function AdminDashboardPage() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const cardStyle = {
    padding: 24,
    borderRadius: 14,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome, Administrator
          </h1>

          <p className="page-subtitle">
            Manage your school's academic activities, students, teachers,
            classes and examination records from one place.
          </p>

          {storedUser.email && (
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--text-muted)",
                marginTop: 8,
              }}
            >
              Signed in as {storedUser.email}
            </p>
          )}
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="stats-grid">
        <div className="card" style={cardStyle}>
          <div className="card-header">
            <h3 className="card-title">Students</h3>
            <GraduationCap size={22} color="#2563eb" />
          </div>

          <p className="page-subtitle">
            Student records and registrations
          </p>

          <Link
            to="/students"
            className="btn btn-secondary"
            style={{ marginTop: 18, alignSelf: "flex-start" }}
          >
            Manage Students <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="card" style={cardStyle}>
          <div className="card-header">
            <h3 className="card-title">Teachers</h3>
            <Users size={22} color="#0891b2" />
          </div>

          <p className="page-subtitle">
            Teaching staff and assignments
          </p>

          <Link
            to="/teachers"
            className="btn btn-secondary"
            style={{ marginTop: 18, alignSelf: "flex-start" }}
          >
            Manage Teachers <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="card" style={cardStyle}>
          <div className="card-header">
            <h3 className="card-title">Academic Setup</h3>
            <Settings size={22} color="#7c3aed" />
          </div>

          <p className="page-subtitle">
            Classes, subjects and enrollments
          </p>

          <Link
            to="/classes"
            className="btn btn-secondary"
            style={{ marginTop: 18, alignSelf: "flex-start" }}
          >
            Manage Classes <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      {/* ADMINISTRATION */}
      <div>
        <div style={{ marginBottom: 18 }}>
          <h2 className="card-title">Administration</h2>

          <p className="page-subtitle">
            Select an area below to manage your school.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 20,
          }}
        >
          {managementPages.map((page) => {
            const Icon = page.icon;

            return (
              <Link
                to={page.path}
                key={page.path}
                className="card"
                style={{
                  ...cardStyle,
                  textDecoration: "none",
                  color: "inherit",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  minHeight: 210,
                  transition: "transform 0.2s ease",
                }}
              >
                {/* ICON */}
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: `${page.color}15`,
                    color: page.color,
                    flexShrink: 0,
                  }}
                >
                  <Icon size={24} />
                </div>

                {/* CARD CONTENT */}
                <div>
                  <h3
                    style={{
                      fontSize: "1rem",
                      fontWeight: 700,
                      marginBottom: 8,
                    }}
                  >
                    {page.title}
                  </h3>

                  <p
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-muted)",
                      lineHeight: 1.7,
                      margin: 0,
                    }}
                  >
                    {page.description}
                  </p>
                </div>

                {/* CARD LINK */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: "var(--primary-500)",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    marginTop: "auto",
                  }}
                >
                  Open page <ArrowUpRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
