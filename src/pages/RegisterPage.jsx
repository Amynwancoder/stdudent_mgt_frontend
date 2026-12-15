import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'student',
    department: '',
    qualification: '',
    guardianName: '',
    guardianPhone: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.role === 'teacher' && (!form.department.trim() || form.department.trim().length < 2)) {
      next.department = 'Department is required for teacher accounts.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register(form);
      toast.success(`Account created! Welcome, ${user.full_name}.`);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Registration failed.');
      if (err.errors) setErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-mark">LA</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Lumina Academy</div>
            <div style={{ fontSize: '0.78rem', color: '#a5b4fc', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Portal Registration
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460, position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '2.35rem', lineHeight: 1.15, fontWeight: 800, marginBottom: 16 }}>
            Join the digital campus workspace.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.65 }}>
            Register as a student to inspect your enrolled subjects and examination grades, or as a teacher to manage class rosters and scores.
          </p>
        </div>

        <div style={{ fontSize: '0.84rem', color: '#c7d2fe', position: 'relative', zIndex: 1 }}>
          TECH4YOUTH Full-Stack Capstone • Project 2
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card" style={{ maxWidth: 500 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Create Account</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4 }}>
              Select your role and complete your profile details.
            </p>
          </div>

          {serverError && (
            <div style={{ marginBottom: 16 }}>
              <ErrorBanner message={serverError} />
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { id: 'student', label: 'Student', icon: GraduationCap },
                { id: 'teacher', label: 'Teacher', icon: UserCheck },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = form.role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, role: opt.id })}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: `1.5px solid ${active ? 'var(--primary-500)' : 'var(--border-strong)'}`,
                      background: active ? 'var(--primary-50)' : 'var(--bg-surface)',
                      color: active ? 'var(--primary-600)' : 'var(--text-secondary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={17} /> {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                className={`form-input ${errors.fullName ? 'has-error' : ''}`}
                placeholder="e.g. Kwame Boateng"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                className={`form-input ${errors.email ? 'has-error' : ''}`}
                placeholder="name@luminaacademy.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-password">
                Password (min. 6 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                className={`form-input ${errors.password ? 'has-error' : ''}`}
                placeholder="Create a strong password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            {form.role === 'teacher' ? (
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-dept">
                    Department
                  </label>
                  <input
                    id="reg-dept"
                    type="text"
                    className={`form-input ${errors.department ? 'has-error' : ''}`}
                    placeholder="e.g. Sciences"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  />
                  {errors.department && <span className="field-error">{errors.department}</span>}
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-qual">
                    Qualification
                  </label>
                  <input
                    id="reg-qual"
                    type="text"
                    className="form-input"
                    placeholder="e.g. B.Sc. Education"
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  />
                </div>
              </div>
            ) : (
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-guardian">
                    Guardian Name
                  </label>
                  <input
                    id="reg-guardian"
                    type="text"
                    className="form-input"
                    placeholder="Parent or guardian"
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-phone">
                    Guardian Phone
                  </label>
                  <input
                    id="reg-phone"
                    type="text"
                    className="form-input"
                    placeholder="+233..."
                    value={form.guardianPhone}
                    onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 6, padding: '11px 16px' }}>
              {submitting ? 'Creating Account...' : 'Create Account'} <ArrowRight size={16} />
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--primary-500)', fontWeight: 600 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
