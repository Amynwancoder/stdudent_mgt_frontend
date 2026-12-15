
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, GraduationCap, Pencil, Plus, Search, Trash2 } from 'lucide-react';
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

const STUDENTS_URL = `${ApiUrl.BASE_URL}/students`;

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: 'Password123!',
  studentCode: '',
  dateOfBirth: '',
  gender: 'female',
  guardianName: '',
  guardianPhone: '',
  address: '',
  enrollmentStatus: 'active',
  classId: '',
};

async function readResponse(response) {
  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Something went wrong.');
  }

  return result;
}

export default function StudentsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    classId: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
    page: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch classes
  const fetchClasses = useCallback(async () => {
    try {
      const response = await fetch(ApiUrl.CLASSES);
      const result = await readResponse(response);

      setClasses(result.data || []);
    } catch (err) {
      console.error('FETCH CLASSES ERROR:', err);
    }
  }, []);

  // Fetch students
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams({
        search: filters.search || '',
        status: filters.status || '',
        classId: filters.classId || '',
        sortBy: filters.sortBy || 'created_at',
        sortOrder: filters.sortOrder || 'DESC',
        page: String(filters.page || 1),
        limit: '10',
      });

      const response = await fetch(`${STUDENTS_URL}?${query.toString()}`);
      const result = await readResponse(response);

      setStudents(result.data || []);

      setPagination(
        result.pagination || {
          page: 1,
          totalPages: 1,
          total: 0,
        }
      );
    } catch (err) {
      console.error('FETCH STUDENTS ERROR:', err);
      setError(err.message || 'Failed to load student records.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 180);

    return () => clearTimeout(timer);
  }, [fetchStudents]);

  // Open create modal
  const openCreateModal = () => {
    setEditingStudent(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (student) => {
    setEditingStudent(student);

    setForm({
      fullName: student.full_name || '',
      email: student.email || '',
      password: '',
      studentCode: student.student_code || '',
      dateOfBirth: student.date_of_birth
        ? String(student.date_of_birth).slice(0, 10)
        : '',
      gender: student.gender || 'female',
      guardianName: student.guardian_name || '',
      guardianPhone: student.guardian_phone || '',
      address: student.address || '',
      enrollmentStatus: student.enrollment_status || 'active',
      classId: student.class_id ? String(student.class_id) : '',
    });

    setFormErrors({});
    setModalOpen(true);
  };

  // Validate form
  const validateForm = () => {
    const next = {};

    if (
      !form.fullName.trim() ||
      form.fullName.trim().length < 2
    ) {
      next.fullName = 'Full name is required.';
    }

    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      next.email = 'Valid email is required.';
    }

    if (
      !editingStudent &&
      form.password &&
      form.password.length < 6
    ) {
      next.password = 'Password must be at least 6 characters.';
    }

    setFormErrors(next);

    return Object.keys(next).length === 0;
  };

  // Add or update student
  const handleSave = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSaving(true);

    try {
      const url = editingStudent
        ? `${STUDENTS_URL}/${editingStudent.id}`
        : STUDENTS_URL;

      const response = await fetch(url, {
        method: editingStudent ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const result = await readResponse(response);

      toast.success(
        editingStudent
          ? 'Student record updated.'
          : 'New student added.'
      );

      setModalOpen(false);
      setForm(EMPTY_FORM);
      setEditingStudent(null);

      await fetchStudents();
    } catch (err) {
      console.error('SAVE STUDENT ERROR:', err);

      toast.error(err.message || 'Unable to save student.');

      if (err.errors) {
        setFormErrors(err.errors);
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete student
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `${STUDENTS_URL}/${deleteTarget.id}`,
        {
          method: 'DELETE',
        }
      );

      await readResponse(response);

      toast.success('Student record deleted.');

      setDeleteTarget(null);

      await fetchStudents();
    } catch (err) {
      console.error('DELETE STUDENT ERROR:', err);
      toast.error(err.message || 'Failed to delete student.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students Directory</h1>
          <p className="page-subtitle">
            Search, filter, enroll, and inspect student academic profiles.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateModal}
          >
            <Plus size={17} /> Add Student
          </button>
        )}
      </div>

      <div className="card card-padded">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />

              <input
                type="text"
                className="form-input"
                placeholder="Search by name, code, email, guardian..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    search: e.target.value,
                    page: 1,
                  })
                }
                aria-label="Search students"
              />
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 165 }}
              value={filters.classId}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  classId: e.target.value,
                  page: 1,
                })
              }
              aria-label="Filter by class"
            >
              <option value="">All Classes</option>

              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.section})
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 145 }}
              value={filters.status}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value,
                  page: 1,
                })
              }
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="graduated">Graduated</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 155 }}
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split(':');

                setFilters({
                  ...filters,
                  sortBy,
                  sortOrder,
                  page: 1,
                });
              }}
              aria-label="Sort students"
            >
              <option value="created_at:DESC">Newest First</option>
              <option value="full_name:ASC">Name (A-Z)</option>
              <option value="student_code:ASC">Student Code</option>
            </select>
          </div>
        </div>
      </div>

      <ErrorBanner
        message={error}
        onRetry={fetchStudents}
      />

      {loading ? (
        <LoadingState
          message="Loading student directory..."
          rows={6}
        />
      ) : (
        <div className="card">
          {students.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No matching students"
              description="Try adjusting your search query or filters, or add a new student record."
              action={
                isAdmin && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={openCreateModal}
                  >
                    <Plus size={16} /> Add Student
                  </button>
                )
              }
            />
          ) : (
            <>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Student</th>
                      <th>Current Class</th>
                      <th>Guardian</th>
                      <th>Avg Score</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id}>
                        <td className="mono">
                          {s.student_code || '—'}
                        </td>

                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {s.full_name}
                          </div>

                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-muted)',
                            }}
                          >
                            {s.email}
                          </div>
                        </td>

                        <td>
                          {s.current_class_name || (
                            <span style={{ color: 'var(--text-muted)' }}>
                              Not enrolled
                            </span>
                          )}
                        </td>

                        <td>
                          <div>{s.guardian_name || '—'}</div>

                          {s.guardian_phone && (
                            <div
                              style={{
                                fontSize: '0.77rem',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {s.guardian_phone}
                            </div>
                          )}
                        </td>

                        <td className="mono">
                          {s.average_score
                            ? `${s.average_score}%`
                            : '—'}
                        </td>

                        <td>
                          <Badge>
                            {s.enrollment_status || 'Not enrolled'}
                          </Badge>
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              gap: 6,
                            }}
                          >
                            <Link
                              to={`/students/${s.id}`}
                              className="btn btn-secondary btn-sm"
                              title="View profile"
                            >
                              <Eye size={14} /> View
                            </Link>

                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => openEditModal(s)}
                                  title="Edit student"
                                >
                                  <Pencil size={14} />
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{
                                    color: 'var(--danger-text)',
                                  }}
                                  onClick={() => setDeleteTarget(s)}
                                  title="Delete student"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={(p) =>
                  setFilters({
                    ...filters,
                    page: p,
                  })
                }
              />
            </>
          )}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingStudent
            ? 'Edit Student Record'
            : 'Register New Student'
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
              form="student-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editingStudent
                  ? 'Update Student'
                  : 'Create Student'}
            </button>
          </>
        }
      >
        <form
          id="student-form"
          onSubmit={handleSave}
          className="form-grid"
          noValidate
        >
          <div className="form-field">
            <label className="form-label" htmlFor="stu-name">
              Full Name *
            </label>

            <input
              id="stu-name"
              className={`form-input ${
                formErrors.fullName ? 'has-error' : ''
              }`}
              value={form.fullName}
              onChange={(e) =>
                setForm({
                  ...form,
                  fullName: e.target.value,
                })
              }
              placeholder="e.g. Ama Owusu"
            />

            {formErrors.fullName && (
              <span className="field-error">
                {formErrors.fullName}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="stu-email">
              Email Address *
            </label>

            <input
              id="stu-email"
              type="email"
              className={`form-input ${
                formErrors.email ? 'has-error' : ''
              }`}
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              placeholder="student@luminaacademy.edu"
            />

            {formErrors.email && (
              <span className="field-error">
                {formErrors.email}
              </span>
            )}
          </div>

          {!editingStudent && (
            <div className="form-field">
              <label className="form-label" htmlFor="stu-pass">
                Initial Password
              </label>

              <input
                id="stu-pass"
                type="password"
                className={`form-input ${
                  formErrors.password ? 'has-error' : ''
                }`}
                value={form.password}
                onChange={(e) =>
                  setForm({
                    ...form,
                    password: e.target.value,
                  })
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
            <label className="form-label" htmlFor="stu-code">
              Student Code (auto if blank)
            </label>

            <input
              id="stu-code"
              className="form-input"
              value={form.studentCode}
              onChange={(e) =>
                setForm({
                  ...form,
                  studentCode: e.target.value,
                })
              }
              placeholder="STU-2026-009"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="stu-dob">
              Date of Birth
            </label>

            <input
              id="stu-dob"
              type="date"
              className="form-input"
              value={form.dateOfBirth}
              onChange={(e) =>
                setForm({
                  ...form,
                  dateOfBirth: e.target.value,
                })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="stu-gender">
              Gender
            </label>

            <select
              id="stu-gender"
              className="form-select"
              value={form.gender}
              onChange={(e) =>
                setForm({
                  ...form,
                  gender: e.target.value,
                })
              }
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="stu-status">
              Enrollment Status
            </label>

            <select
              id="stu-status"
              className="form-select"
              value={form.enrollmentStatus}
              onChange={(e) =>
                setForm({
                  ...form,
                  enrollmentStatus: e.target.value,
                })
              }
            >
              <option value="active">Active</option>
              <option value="graduated">Graduated</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {!editingStudent && (
            <div className="form-field">
              <label className="form-label" htmlFor="stu-class">
                Assign Initial Class
              </label>

              <select
                id="stu-class"
                className="form-select"
                value={form.classId}
                onChange={(e) =>
                  setForm({
                    ...form,
                    classId: e.target.value,
                  })
                }
              >
                <option value="">Leave unassigned</option>

                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.section})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="stu-guardian">
              Guardian Name
            </label>

            <input
              id="stu-guardian"
              className="form-input"
              value={form.guardianName}
              onChange={(e) =>
                setForm({
                  ...form,
                  guardianName: e.target.value,
                })
              }
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="stu-gphone">
              Guardian Phone
            </label>

            <input
              id="stu-gphone"
              className="form-input"
              value={form.guardianPhone}
              onChange={(e) =>
                setForm({
                  ...form,
                  guardianPhone: e.target.value,
                })
              }
            />
          </div>

          <div className="form-field full-span">
            <label className="form-label" htmlFor="stu-address">
              Home Address
            </label>

            <input
              id="stu-address"
              className="form-input"
              value={form.address}
              onChange={(e) =>
                setForm({
                  ...form,
                  address: e.target.value,
                })
              }
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Student Record"
        message={`Remove ${deleteTarget?.full_name} (${
          deleteTarget?.student_code || ''
        })? This will also delete their enrollments and examination results.`}
      />
    </div>
  );
}
