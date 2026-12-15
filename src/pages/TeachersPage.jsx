
import { useCallback, useEffect, useState } from 'react';
import {
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';

import ApiUrl from '../constants/ApiUrl';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

import Badge from '../components/UI/Badge.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import Modal from '../components/UI/Modal.jsx';
import Pagination from '../components/UI/Pagination.jsx';

const TEACHERS_URL = ApiUrl.TEACHERS;

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: 'Password123!',
  employeeCode: '',
  department: '',
  qualification: '',
  phone: '',
  hireDate: '',
  status: 'active',
};

async function readResponse(response) {
  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Something went wrong.');
  }

  return result;
}

export default function TeachersPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [filters, setFilters] = useState({
    search: '',
    department: '',
    status: '',
    page: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch teachers
  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams({
        search: filters.search || '',
        department: filters.department || '',
        status: filters.status || '',
        page: String(filters.page || 1),
        limit: '12',
      });

      const response = await fetch(
        `${TEACHERS_URL}?${query.toString()}`
      );

      const result = await readResponse(response);

      setTeachers(result.data || []);
      setDepartments(result.departments || []);

      setPagination(
        result.pagination || {
          page: 1,
          totalPages: 1,
          total: 0,
        }
      );
    } catch (err) {
      console.error('FETCH TEACHERS ERROR:', err);
      setError(err.message || 'Failed to load teacher records.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchTeachers, 180);

    return () => clearTimeout(timer);
  }, [fetchTeachers]);

  // Open create modal
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  // Open edit modal
  const openEdit = (teacher) => {
    setEditing(teacher);

    setForm({
      fullName: teacher.full_name || '',
      email: teacher.email || '',
      password: '',
      employeeCode: teacher.employee_code || '',
      department: teacher.department || '',
      qualification: teacher.qualification || '',
      phone: teacher.phone || '',
      hireDate: teacher.hire_date
        ? String(teacher.hire_date).slice(0, 10)
        : '',
      status: teacher.status || 'active',
    });

    setFormErrors({});
    setModalOpen(true);
  };

  // Validate form
  const validate = () => {
    const next = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full name is required.';
    }

    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      next.email = 'Valid email is required.';
    }

    if (!form.department.trim()) {
      next.department = 'Department is required.';
    }

    if (!editing && (!form.password || form.password.length < 6)) {
      next.password = 'Password must be at least 6 characters.';
    }

    setFormErrors(next);

    return Object.keys(next).length === 0;
  };

  // Add or update teacher
  const handleSave = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSaving(true);

    try {
      const url = editing
        ? `${TEACHERS_URL}/${editing.id}`
        : TEACHERS_URL;

      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          department: form.department,
          qualification: form.qualification,
          phone: form.phone,
        }),
      });

      await readResponse(response);

      toast.success(
        editing
          ? 'Teacher profile updated.'
          : 'Teacher added to faculty.'
      );

      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);

      await fetchTeachers();
    } catch (err) {
      console.error('SAVE TEACHER ERROR:', err);

      toast.error(err.message || 'Unable to save teacher.');

      if (err.errors) {
        setFormErrors(err.errors);
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete teacher
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `${TEACHERS_URL}/${deleteTarget.id}`,
        {
          method: 'DELETE',
        }
      );

      await readResponse(response);

      toast.success('Teacher record deleted.');

      setDeleteTarget(null);

      await fetchTeachers();
    } catch (err) {
      console.error('DELETE TEACHER ERROR:', err);
      toast.error(err.message || 'Failed to delete teacher.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Faculty & Teachers</h1>
          <p className="page-subtitle">
            Manage academic staff profiles, departments, and subject loads.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            <Plus size={17} /> Add Teacher
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card card-padded">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />

              <input
                type="text"
                className="form-input"
                placeholder="Search by name, code, department..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    search: e.target.value,
                    page: 1,
                  })
                }
              />
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 185 }}
              value={filters.department}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  department: e.target.value,
                  page: 1,
                })
              }
            >
              <option value="">All Departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 140 }}
              value={filters.status}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value,
                  page: 1,
                })
              }
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <ErrorBanner
        message={error}
        onRetry={fetchTeachers}
      />

      {/* Teachers list */}
      {loading ? (
        <LoadingState
          message="Loading faculty directory..."
          rows={5}
        />
      ) : teachers.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={UserCheck}
            title="No teachers found"
            description="Adjust your filters or add a new teacher to the directory."
            action={
              isAdmin && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openCreate}
                >
                  <Plus size={16} /> Add Teacher
                </button>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="cards-grid">
            {teachers.map((teacher) => (
              <div
                key={teacher.id}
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
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      className="mono"
                      style={{
                        fontSize: '0.76rem',
                        color: 'var(--primary-500)',
                        fontWeight: 600,
                      }}
                    >
                      {teacher.employee_code || 'Teacher'}
                    </div>

                    <h3
                      style={{
                        fontSize: '1.08rem',
                        fontWeight: 700,
                        marginTop: 2,
                      }}
                    >
                      {teacher.full_name}
                    </h3>

                    <div
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-muted)',
                        marginTop: 2,
                      }}
                    >
                      {teacher.department || 'No department'}
                    </div>
                  </div>

                  <Badge>{teacher.status || 'active'}</Badge>
                </div>

                <div
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  {teacher.qualification && (
                    <div>
                      Qualification:{' '}
                      <strong>{teacher.qualification}</strong>
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Mail size={14} color="var(--text-muted)" />
                    {teacher.email}
                  </div>

                  {teacher.phone && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Phone size={14} color="var(--text-muted)" />
                      {teacher.phone}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-color)',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>
                    {teacher.homeroom_classes_count || 0} homeroom •{' '}
                    {teacher.subjects_assigned_count || 0} subjects
                  </span>

                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(teacher)}
                      >
                        <Pencil size={14} /> Edit
                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger-text)' }}
                        onClick={() => setDeleteTarget(teacher)}
                        title="Delete teacher"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(page) =>
                setFilters({
                  ...filters,
                  page,
                })
              }
            />
          </div>
        </>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? 'Edit Teacher Profile'
            : 'Add Faculty Teacher'
        }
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
              form="teacher-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editing
                  ? 'Update Teacher'
                  : 'Create Teacher'}
            </button>
          </>
        }
      >
        <form
          id="teacher-form"
          onSubmit={handleSave}
          className="form-grid"
          noValidate
        >
          <div className="form-field">
            <label className="form-label" htmlFor="tch-name">
              Full Name *
            </label>

            <input
              id="tch-name"
              className={`form-input ${
                formErrors.fullName ? 'has-error' : ''
              }`}
              value={form.fullName}
              onChange={(e) =>
                setForm({ ...form, fullName: e.target.value })
              }
            />

            {formErrors.fullName && (
              <span className="field-error">
                {formErrors.fullName}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tch-email">
              Email *
            </label>

            <input
              id="tch-email"
              type="email"
              className={`form-input ${
                formErrors.email ? 'has-error' : ''
              }`}
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            {formErrors.email && (
              <span className="field-error">
                {formErrors.email}
              </span>
            )}
          </div>

          {!editing && (
            <div className="form-field">
              <label className="form-label" htmlFor="tch-pass">
                Initial Password *
              </label>

              <input
                id="tch-pass"
                type="password"
                className={`form-input ${
                  formErrors.password ? 'has-error' : ''
                }`}
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />

              {formErrors.password && (
                <span className="field-error">
                  {formErrors.password}
                </span>
              )}
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="tch-code">
              Employee Code
            </label>

            <input
              id="tch-code"
              className="form-input"
              value={form.employeeCode}
              onChange={(e) =>
                setForm({ ...form, employeeCode: e.target.value })
              }
              placeholder="Auto if blank"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tch-dept">
              Department *
            </label>

            <input
              id="tch-dept"
              className={`form-input ${
                formErrors.department ? 'has-error' : ''
              }`}
              value={form.department}
              onChange={(e) =>
                setForm({ ...form, department: e.target.value })
              }
              placeholder="e.g. Natural Sciences"
            />

            {formErrors.department && (
              <span className="field-error">
                {formErrors.department}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tch-qual">
              Qualification
            </label>

            <input
              id="tch-qual"
              className="form-input"
              value={form.qualification}
              onChange={(e) =>
                setForm({ ...form, qualification: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tch-phone">
              Phone
            </label>

            <input
              id="tch-phone"
              className="form-input"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tch-hire">
              Hire Date
            </label>

            <input
              id="tch-hire"
              type="date"
              className="form-input"
              value={form.hireDate}
              onChange={(e) =>
                setForm({ ...form, hireDate: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tch-status">
              Status
            </label>

            <select
              id="tch-status"
              className="form-select"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Teacher"
        message={`Delete teacher profile for ${deleteTarget?.full_name}? Their assigned classes will become unassigned.`}
      />
    </div>
  );
}
