
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Eye,
  Pencil,
  Plus,
  School,
  Search,
  Trash2,
  Users,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import Modal from '../components/UI/Modal.jsx';

import ApiUrl from '../constants/ApiUrl';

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

  // FETCH CLASSES
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams({ search }).toString();

      const response = await fetch(`${ApiUrl.CLASSES}?${query}`);
      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Failed to load classes.');
      }

      setClasses(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load classes.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchClasses, 180);
    return () => clearTimeout(timer);
  }, [fetchClasses]);

  // FETCH TEACHERS
  const fetchTeachers = useCallback(async () => {
    try {
      const response = await fetch(ApiUrl.TEACHERS_LIST);
      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Failed to load teachers.');
      }

      setTeachers(res.data || []);
    } catch (err) {
      console.error('FETCH TEACHERS ERROR:', err);
      toast.error(err.message || 'Failed to load teachers.');
    }
  }, [toast]);

  useEffect(() => {
    if (isAdmin) {
      fetchTeachers();
    }
  }, [isAdmin, fetchTeachers]);

  // OPEN CREATE MODAL
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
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

  // CREATE / UPDATE CLASS
  const handleSave = async (e) => {
    e.preventDefault();

    const errs = {};

    if (!form.name.trim()) {
      errs.name = 'Class name is required.';
    }

    if (!form.section.trim()) {
      errs.section = 'Section is required.';
    }

    if (Number(form.capacity) <= 0) {
      errs.capacity = 'Capacity must be positive.';
    }

    setFormErrors(errs);

    if (Object.keys(errs).length > 0) return;

    setSaving(true);

    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity),
        classTeacherId: form.classTeacherId || null,
      };

      const url = editing
        ? `${ApiUrl.CLASSES}/${editing.id}`
        : ApiUrl.CLASSES;

      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Unable to save class.');
      }

      toast.success(editing ? 'Class updated.' : 'Class created.');

      setModalOpen(false);
      setForm(EMPTY_FORM);

      await fetchClasses();
    } catch (err) {
      toast.error(err.message || 'Unable to save class.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE CLASS
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `${ApiUrl.CLASSES}/${deleteTarget.id}`,
        {
          method: 'DELETE',
        }
      );

      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Failed to delete class.');
      }

      toast.success('Class deleted.');
      setDeleteTarget(null);

      await fetchClasses();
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

          <p className="page-subtitle">
            Manage class rooms, homeroom teachers, assigned subjects, and student rosters.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            <Plus size={17} /> Add Class
          </button>
        )}
      </div>

      {/* SEARCH */}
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

      {/* ERROR */}
      <ErrorBanner
        message={error}
        onRetry={fetchClasses}
      />

      {/* CLASSES */}
      {loading ? (
        <LoadingState message="Loading classes..." rows={4} />
      ) : classes.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={School}
            title="No classes found"
            description="Create a class to assign students and subjects."
          />
        </div>
      ) : (
        <div className="cards-grid">
          {classes.map((c) => {
            const pct = c.capacity
              ? Math.min(
                  100,
                  Math.round(
                    (Number(c.enrolled_count || 0) / Number(c.capacity)) * 100
                  )
                )
              : 0;

            return (
              <div
                key={c.id}
                className="card card-padded"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div>
                    <div
                      className="mono"
                      style={{
                        fontSize: '0.76rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {c.academic_year} • {c.room || 'Room TBA'}
                    </div>

                    <h3
                      style={{
                        fontSize: '1.12rem',
                        fontWeight: 700,
                        marginTop: 2,
                      }}
                    >
                      {c.name} ({c.section})
                    </h3>
                  </div>

                  <span className="badge badge-info">
                    {c.average_score
                      ? `${c.average_score}% Avg`
                      : 'No scores'}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: '0.86rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Homeroom:{' '}
                  <strong>
                    {c.teacher_name || 'Unassigned'}
                  </strong>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.8rem',
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <Users size={14} />
                      {c.enrolled_count || 0}/{c.capacity} Students
                    </span>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <BookOpen size={14} />
                      {c.subjects_count || 0} Subjects
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-color)',
                  }}
                >
                  <Link
                    to={`/classes/${c.id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Eye size={14} /> Manage / Roster
                  </Link>

                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(c)}
                      >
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

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Class' : 'Create Class'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              form="class-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editing
                  ? 'Update Class'
                  : 'Create Class'}
            </button>
          </>
        }
      >
        <form
          id="class-form"
          onSubmit={handleSave}
          className="form-grid"
          noValidate
        >
          <div className="form-field">
            <label className="form-label" htmlFor="cls-name">
              Class Name *
            </label>

            <input
              id="cls-name"
              className={`form-input ${formErrors.name ? 'has-error' : ''}`}
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="e.g. Grade 10 Science"
            />

            {formErrors.name && (
              <span className="field-error">
                {formErrors.name}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cls-section">
              Section *
            </label>

            <input
              id="cls-section"
              className={`form-input ${formErrors.section ? 'has-error' : ''}`}
              value={form.section}
              onChange={(e) =>
                setForm({ ...form, section: e.target.value })
              }
            />

            {formErrors.section && (
              <span className="field-error">
                {formErrors.section}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cls-year">
              Academic Year
            </label>

            <input
              id="cls-year"
              className="form-input"
              value={form.academicYear}
              onChange={(e) =>
                setForm({ ...form, academicYear: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cls-room">
              Room
            </label>

            <input
              id="cls-room"
              className="form-input"
              value={form.room}
              onChange={(e) =>
                setForm({ ...form, room: e.target.value })
              }
              placeholder="e.g. Block B-101"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cls-cap">
              Capacity
            </label>

            <input
              id="cls-cap"
              type="number"
              min="1"
              className="form-input"
              value={form.capacity}
              onChange={(e) =>
                setForm({ ...form, capacity: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cls-teacher">
              Homeroom Teacher
            </label>

            <select
              id="cls-teacher"
              className="form-select"
              value={form.classTeacherId}
              onChange={(e) =>
                setForm({
                  ...form,
                  classTeacherId: e.target.value,
                })
              }
            >
              <option value="">Unassigned</option>

              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.department || 'Teacher'})
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION */}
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
