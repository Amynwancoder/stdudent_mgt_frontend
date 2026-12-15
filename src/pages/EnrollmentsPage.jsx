import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest, buildQueryString } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Badge from '../components/UI/Badge.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import Modal from '../components/UI/Modal.jsx';
import Pagination from '../components/UI/Pagination.jsx';

export default function EnrollmentsPage() {
  const { isAdmin, isStudent } = useAuth();
  const toast = useToast();

  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', classId: '', status: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ studentId: '', classId: '', academicYear: '2026/2027', status: 'active' });
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/enrollments${buildQueryString({ ...filters, limit: 15 })}`);
      setEnrollments(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load enrollments.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(fetchEnrollments, 180);
    return () => clearTimeout(t);
  }, [fetchEnrollments]);

  useEffect(() => {
    apiRequest('/classes').then((res) => setClasses(res.data || [])).catch(() => {});
    if (isAdmin) {
      apiRequest('/students?limit=100').then((res) => setStudents(res.data || [])).catch(() => {});
    }
  }, [isAdmin]);

  const openCreate = () => {
    setEditing(null);
    setForm({ studentId: '', classId: '', academicYear: '2026/2027', status: 'active' });
    setModalOpen(true);
  };

  const openEdit = (enr) => {
    setEditing(enr);
    setForm({
      studentId: enr.student_id,
      classId: enr.class_id,
      academicYear: enr.academic_year || '2026/2027',
      status: enr.status || 'active',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing && (!form.studentId || !form.classId)) {
      toast.error('Please select both student and class.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/enrollments/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Enrollment updated.');
      } else {
        await apiRequest('/enrollments', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Student assigned to class.');
      }
      setModalOpen(false);
      fetchEnrollments();
    } catch (err) {
      toast.error(err.message || 'Failed to save enrollment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/enrollments/${deleteTarget.id}`, { method: 'DELETE' });
      toast.success('Enrollment removed.');
      setDeleteTarget(null);
      fetchEnrollments();
    } catch (err) {
      toast.error(err.message || 'Failed to delete enrollment.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isStudent ? 'My Class Enrollments' : 'Student Enrollments'}</h1>
          <p className="page-subtitle">Assign students to classes and track academic year placements.</p>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={17} /> Assign Student to Class
          </button>
        )}
      </div>

      {!isStudent && (
        <div className="card card-padded">
          <div className="toolbar">
            <div className="toolbar-group">
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search student or class..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                />
              </div>

              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 180 }}
                value={filters.classId}
                onChange={(e) => setFilters({ ...filters, classId: e.target.value, page: 1 })}
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
                ))}
              </select>

              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 145 }}
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="transferred">Transferred</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <ErrorBanner message={error} onRetry={fetchEnrollments} />

      {loading ? (
        <LoadingState message="Loading enrollments..." rows={5} />
      ) : (
        <div className="card">
          {enrollments.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No enrollment records found" description="Enroll students into classes to manage placements." />
          ) : (
            <>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Homeroom Teacher</th>
                      <th>Academic Year</th>
                      <th>Enrolled Date</th>
                      <th>Status</th>
                      {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.map((enr) => (
                      <tr key={enr.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{enr.student_name}</div>
                          <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{enr.student_code}</div>
                        </td>
                        <td>{enr.class_name} ({enr.section})</td>
                        <td>{enr.homeroom_teacher || '—'}</td>
                        <td className="mono">{enr.academic_year}</td>
                        <td className="mono">{enr.enrolled_at ? String(enr.enrolled_at).slice(0, 10) : '—'}</td>
                        <td><Badge>{enr.status}</Badge></td>
                        {isAdmin && (
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(enr)}>
                                <Pencil size={14} /> Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                style={{ color: 'var(--danger-text)' }}
                                onClick={() => setDeleteTarget(enr)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={(p) => setFilters({ ...filters, page: p })}
              />
            </>
          )}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Update Enrollment' : 'Assign Student to Class'}
        maxWidth={480}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="enrollment-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Enrollment' : 'Assign Student'}
            </button>
          </>
        }
      >
        <form id="enrollment-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!editing && (
            <div className="form-field">
              <label className="form-label" htmlFor="enr-student">Student *</label>
              <select
                id="enr-student"
                className="form-select"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              >
                <option value="">Select student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.student_code} — {s.full_name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="enr-class">Class *</label>
            <select
              id="enr-class"
              className="form-select"
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
            >
              <option value="">Select class...</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.section}) — {c.enrolled_count}/{c.capacity}</option>
              ))}
            </select>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="enr-year">Academic Year</label>
              <input
                id="enr-year"
                className="form-input"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="enr-status">Status</label>
              <select
                id="enr-status"
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="transferred">Transferred</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Remove Enrollment"
        message={`Remove ${deleteTarget?.student_name} from ${deleteTarget?.class_name}?`}
      />
    </div>
  );
}
