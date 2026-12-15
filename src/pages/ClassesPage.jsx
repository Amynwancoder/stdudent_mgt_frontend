import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Eye, Pencil, Plus, School, Search, Trash2, Users } from 'lucide-react';
import { apiRequest, buildQueryString } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import Modal from '../components/UI/Modal.jsx';

const EMPTY_FORM = {
  name: '',
  section: 'A',
  academicYear: '2026/2027',
  room: '',
  capacity: 35,
  classTeacherId: '',
};

export default function ClassesPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/classes${buildQueryString({ search })}`);
      setClasses(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load classes.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchClasses, 180);
    return () => clearTimeout(t);
  }, [fetchClasses]);

  useEffect(() => {
    if (isAdmin) {
      apiRequest('/teachers?limit=100')
        .then((res) => setTeachers(res.data || []))
        .catch(() => {});
    }
  }, [isAdmin]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name || '',
      section: c.section || 'A',
      academicYear: c.academic_year || '2026/2027',
      room: c.room || '',
      capacity: c.capacity || 35,
      classTeacherId: c.class_teacher_id || '',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Class name is required.';
    if (!form.section.trim()) errs.section = 'Section is required.';
    if (Number(form.capacity) <= 0) errs.capacity = 'Capacity must be positive.';
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/classes/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Class updated.');
      } else {
        await apiRequest('/classes', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Class created.');
      }
      setModalOpen(false);
      fetchClasses();
    } catch (err) {
      toast.error(err.message || 'Unable to save class.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/classes/${deleteTarget.id}`, { method: 'DELETE' });
      toast.success('Class deleted.');
      setDeleteTarget(null);
      fetchClasses();
    } catch (err) {
      toast.error(err.message || 'Failed to delete class.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Classes & Cohorts</h1>
          <p className="page-subtitle">Manage class rooms, homeroom teachers, assigned subjects, and student rosters.</p>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={17} /> Add Class
          </button>
        )}
      </div>

      <div className="card card-padded">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="form-input"
            placeholder="Search classes by name, room, or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={fetchClasses} />

      {loading ? (
        <LoadingState message="Loading classes..." rows={4} />
      ) : classes.length === 0 ? (
        <div className="card">
          <EmptyState icon={School} title="No classes found" description="Create a class to assign students and subjects." />
        </div>
      ) : (
        <div className="cards-grid">
          {classes.map((c) => {
            const pct = c.capacity ? Math.min(100, Math.round((c.enrolled_count / c.capacity) * 100)) : 0;
            return (
              <div key={c.id} className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {c.academic_year} • {c.room || 'Room TBA'}
                    </div>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginTop: 2 }}>
                      {c.name} ({c.section})
                    </h3>
                  </div>
                  <span className="badge badge-info">{c.average_score ? `${c.average_score}% Avg` : 'No scores'}</span>
                </div>

                <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Homeroom: <strong>{c.teacher_name || 'Unassigned'}</strong>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Users size={14} /> {c.enrolled_count}/{c.capacity} Students
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <BookOpen size={14} /> {c.subjects_count} Subjects
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border-color)' }}>
                  <Link to={`/classes/${c.id}`} className="btn btn-secondary btn-sm">
                    <Eye size={14} /> Manage / Roster
                  </Link>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger-text)' }}
                        onClick={() => setDeleteTarget(c)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Class' : 'Create Class'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="class-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Class' : 'Create Class'}
            </button>
          </>
        }
      >
        <form id="class-form" onSubmit={handleSave} className="form-grid" noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="cls-name">Class Name *</label>
            <input
              id="cls-name"
              className={`form-input ${formErrors.name ? 'has-error' : ''}`}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Grade 10 Science"
            />
            {formErrors.name && <span className="field-error">{formErrors.name}</span>}
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="cls-section">Section *</label>
            <input
              id="cls-section"
              className={`form-input ${formErrors.section ? 'has-error' : ''}`}
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
            />
            {formErrors.section && <span className="field-error">{formErrors.section}</span>}
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="cls-year">Academic Year</label>
            <input
              id="cls-year"
              className="form-input"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="cls-room">Room</label>
            <input
              id="cls-room"
              className="form-input"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
              placeholder="e.g. Block B-101"
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="cls-cap">Capacity</label>
            <input
              id="cls-cap"
              type="number"
              className="form-input"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="cls-teacher">Homeroom Teacher</label>
            <select
              id="cls-teacher"
              className="form-select"
              value={form.classTeacherId}
              onChange={(e) => setForm({ ...form, classTeacherId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.department})
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Class"
        message={`Delete ${deleteTarget?.name} (${deleteTarget?.section})? Enrollments and results linked to this class will be removed.`}
      />
    </div>
  );
}
