
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setNotice('');
    setLoading(true);

    try {
      await loginAdmin(form);

      // ADMIN GOES TO ADMIN DASHBOARD
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      setNotice(error.message || 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-mark">LA</div>

          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
              Lumina Academy
            </div>

            <div
              style={{
                fontSize: '0.78rem',
                color: '#a5b4fc',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              Administrator Login
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460, position: 'relative', zIndex: 1 }}>
          <h1
            style={{
              fontSize: '2.35rem',
              lineHeight: 1.15,
              fontWeight: 800,
              marginBottom: 16,
            }}
          >
            Welcome back, Administrator.
          </h1>

          <p style={{ color: '#cbd5e1', lineHeight: 1.65 }}>
            Sign in to manage your school's students, teachers, classes and
            enrollments.
          </p>
        </div>

        <div style={{ fontSize: '0.84rem', color: '#c7d2fe' }}>
          TECH4YOUTH Full-Stack Capstone • Project 2
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card" style={{ maxWidth: 500 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
              Admin Login
            </h2>

            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.88rem',
                marginTop: 4,
              }}
            >
              Enter your administrator credentials.
            </p>
          </div>

          {notice && (
            <div
              style={{
                padding: 12,
                marginBottom: 16,
                borderRadius: 10,
                background: 'var(--primary-50)',
                color: 'var(--primary-600)',
                fontSize: '0.85rem',
              }}
            >
              {notice}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              flexDirection: 'column',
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
                onChange={(event) =>
                  setForm({
                    ...form,
                    email: event.target.value,
                  })
                }
                required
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
                placeholder="Enter your password"
                value={form.password}
                onChange={(event) =>
                  setForm({
                    ...form,
                    password: event.target.value,
                  })
                }
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: 6, padding: '11px 16px' }}
            >
              {loading ? 'Signing In...' : 'Login'}
              <ArrowRight size={16} />
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: 18,
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            Don't have an admin account?{' '}
            <Link
              to="/admin/register"
              style={{
                color: 'var(--primary-500)',
                fontWeight: 600,
              }}
            >
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
