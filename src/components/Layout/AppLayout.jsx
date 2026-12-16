
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import {
  Award,
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  School,
  Sun,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import Badge from '../UI/Badge.jsx';

export default function AppLayout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isStudent = user?.role === 'student';

  const [theme, setTheme] = useState(
    () => localStorage.getItem('portal_theme') || 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portal_theme', theme);
  }, [theme]);

  // LOGOUT
  const handleLogout = () => {
    const loginPath = isAdmin ? '/admin/login' : '/login';

    logout();
    navigate(loginPath, { replace: true });
  };

  // STUDENT NAVIGATION
  const studentNavItems = [
    {
      section: 'Overview',
      links: [
        {
          to: '/dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      section: 'My Academics',
      links: [
        {
          to: '/subjects',
          label: 'My Subjects',
          icon: BookOpen,
        },
        {
          to: '/results',
          label: 'My Exam Results',
          icon: Award,
        },
      ],
    },
    {
      section: 'Account',
      links: [
        {
          to: '/profile',
          label: 'My Profile',
          icon: UserCog,
        },
      ],
    },
  ];

  // ADMIN AND TEACHER NAVIGATION
  const staffNavItems = [
    {
      section: 'Overview',
      links: [
        {
          to: isAdmin ? '/admin/dashboard' : '/dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      section: 'Academic Records',
      links: [
        {
          to: '/students',
          label: 'Students',
          icon: GraduationCap,
        },
        {
          to: '/teachers',
          label: 'Teachers',
          icon: UserCheck,
        },
        {
          to: '/classes',
          label: 'Classes',
          icon: School,
        },
        {
          to: '/subjects',
          label: 'Subjects',
          icon: BookOpen,
        },
        {
          to: '/enrollments',
          label: 'Enrollments',
          icon: ClipboardList,
        },
        {
          to: '/results',
          label: 'Exam Results',
          icon: Award,
        },
      ],
    },
    ...(!isAdmin
      ? [
          {
            section: 'Account',
            links: [
              {
                to: '/profile',
                label: 'My Profile',
                icon: UserCog,
              },
            ],
          },
        ]
      : []),
  ];

  // SELECT NAVIGATION BASED ON ROLE
  const navItems = isStudent ? studentNavItems : staffNavItems;

  // USER INITIALS
  const initials = (user?.full_name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">LA</div>

          <div style={{ flex: 1 }}>
            <div className="brand-title">Lumina Academy</div>
            <div className="brand-subtitle">School Portal</div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon mobile-menu-btn"
            style={{ color: '#cbd5e1' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navItems.map((group) => (
            <div key={group.section}>
              <div className="nav-section-label">
                {group.section}
              </div>

              {group.links.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.05)',
              marginBottom: 10,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #4f46e5, #0d9488)',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.82rem',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.full_name}
              </div>

              <div
                style={{
                  fontSize: '0.73rem',
                  color: '#94a3b8',
                  textTransform: 'capitalize',
                }}
              >
                {user?.role}
                {user?.student_code
                  ? ` • ${user.student_code}`
                  : user?.employee_code
                    ? ` • ${user.employee_code}`
                    : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="nav-link"
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
            }}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-secondary btn-icon mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Users size={16} color="var(--text-muted)" />

              <span
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 500,
                }}
              >
                Academic Session{' '}
                <strong style={{ color: 'var(--text-primary)' }}>
                  2026/2027
                </strong>
              </span>
            </div>
          </div>

          <div className="topbar-right">
            <Badge>{user?.role}</Badge>

            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() =>
                setTheme((previous) =>
                  previous === 'light' ? 'dark' : 'light'
                )
              }
              title={`Switch to ${
                theme === 'light' ? 'dark' : 'light'
              } mode`}
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? (
                <Moon size={17} />
              ) : (
                <Sun size={17} />
              )}
            </button>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
