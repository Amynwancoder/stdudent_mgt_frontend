
import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Badge from '../components/UI/Badge.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog';
import EmptyState from '../components/UI/EmptyState';
import Modal from '../components/UI/Modal';
import Pagination from '../components/UI/Pagination';
import ApiUrl from '../constants/ApiUrl';

export default function EnrollmentsPage() {
  const role = localStorage.getItem('userRole') || 'student';
  const isAdmin = role === 'admin' || role === 'administrator';
  const isStudent = role === 'student';

  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    classId: '',
    status: '',
    page: 1
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    studentId: '',
    classId: '',
    academicYear: '2026/2027',
    status: 'active'
  });

  // LOAD ENROLLMENTS
  const fetchEnrollments = async () => {
    try {
      const response = await fetch(ApiUrl.ENROLLMENTS);
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Failed to load enrollments.');
      }

      setEnrollments(result.data || []);
    } catch (error) {
      console.error('FETCH ENROLLMENTS ERROR:', error);
      setMessage(error.message || 'Unable to load enrollments.');
    } finally {
      setLoading(false);
    }
  };

  // LOAD STUDENTS
  const fetchStudents = async () => {
    try {
      const response = await fetch(ApiUrl.STUDENTS_LIST);
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Failed to load students.');
      }

      setStudents(result.data || []);
    } catch (error) {
      console.error('FETCH STUDENTS ERROR:', error);
      setMessage(error.message || 'Unable to load students.');
    }
  };

  // LOAD CLASSES
  const fetchClasses = async () => {
    try {
      const response = await fetch(ApiUrl.CLASSES);
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Failed to load classes.');
      }

      setClasses(result.data || []);
    } catch (error) {
      console.error('FETCH CLASSES ERROR:', error);
      setMessage(error.message || 'Unable to load classes.');
    }
  };

  useEffect(() => {
    fetchEnrollments();
    fetchStudents();
    fetchClasses();
  }, []);

  // FILTER ENROLLMENTS
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enr) => {
      const search = filters.search.toLowerCase();

      const matchesSearch =
        !search ||
        enr.student_name?.toLowerCase().includes(search) ||
        enr.student_code?.toLowerCase().includes(search) ||
        enr.class_name?.toLowerCase().includes(search);

      const matchesClass =
        !filters.classId ||
        String(enr.class_id) === String(filters.classId);

      const matchesStatus =
        !filters.status || enr.status === filters.status;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [enrollments, filters]);

  // PAGINATION
  const limit = 15;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEnrollments.length / limit)
  );

  const paginatedEnrollments = filteredEnrollments.slice(
    (filters.page - 1) * limit,
    filters.page * limit
  );

  const pagination = {
    page: filters.page,
    totalPages,
    total: filteredEnrollments.length
  };

  // OPEN CREATE MODAL
  const openCreate = () => {
    setEditing(null);

    setForm({
      studentId: '',
      classId: '',
      academicYear: '2026/2027',
      status: 'active'
    });

    setMessage('');
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const openEdit = (enr) => {
    setEditing(enr);

    setForm({
      studentId: enr.student_id,
      classId: enr.class_id,
      academicYear: enr.academic_year || '2026/2027',
      status: enr.status || 'active'
    });

    setMessage('');
    setModalOpen(true);
  };

  // CREATE OR UPDATE ENROLLMENT
  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!editing && !form.studentId) {
      setMessage('Please select a student.');
      return;
    }

    if (!form.classId) {
      setMessage('Please select a class.');
      return;
    }

    if (!form.academicYear.trim()) {
      setMessage('Please enter the academic year.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        studentId: editing ? editing.student_id : Number(form.studentId),
        classId: Number(form.classId),
        academicYear: form.academicYear,
        status: form.status
      };

      const url = editing
        ? `${ApiUrl.ENROLLMENTS}/${editing.id}`
        : ApiUrl.ENROLLMENTS;

      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Unable to save enrollment.');
      }

      setModalOpen(false);
      setMessage(
        editing
          ? 'Enrollment updated successfully.'
          : 'Student assigned to class successfully.'
      );

      await fetchEnrollments();
    } catch (error) {
      console.error('SAVE ENROLLMENT ERROR:', error);
      setMessage(error.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE ENROLLMENT
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setMessage('');

    try {
      const response = await fetch(
        `${ApiUrl.ENROLLMENTS}/${deleteTarget.id}`,
        {
          method: 'DELETE'
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Unable to remove enrollment.');
      }

      setDeleteTarget(null);
      setMessage('Enrollment removed successfully.');

      await fetchEnrollments();
    } catch (error) {
      console.error('DELETE ENROLLMENT ERROR:', error);
      setMessage(error.message || 'Unable to remove enrollment.');
    } finally {
      setDeleting(false);
    }
  };

  // DISPLAY CLASS TEACHER
  const getTeacherName = (classItem) => {
    return (
      classItem.homeroom_teacher ||
      classItem.teacher_name ||
      classItem.class_teacher_name ||
      '—'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isStudent ? 'My Class Enrollments' : 'Student Enrollments'}
          </h1>

          <p className="page-subtitle">
            Assign students to classes and track academic year placements.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            <Plus size={17} /> Assign Student to Class
          </button>
        )}
      </div>

      {message && (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            background: '#dcfce7',
            color: '#166534'
          }}
        >
          {message}
        </div>
      )}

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
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      search: e.target.value,
                      page: 1
                    })
                  }
                />
              </div>

              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 180 }}
                value={filters.classId}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    classId: e.target.value,
                    page: 1
                  })
                }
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
                    page: 1
                  })
                }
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

      <div className="card">
        {loading ? (
          <div style={{ padding: 30, textAlign: 'center' }}>
            Loading enrollments...
          </div>
        ) : paginatedEnrollments.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No enrollment records found"
            description="Enroll students into classes to manage placements."
          />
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

                    {isAdmin && (
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {paginatedEnrollments.map((enr) => (
                    <tr key={enr.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {enr.student_name}
                        </div>

                        <div
                          className="mono"
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--text-muted)'
                          }}
                        >
                          {enr.student_code || enr.student_email || ''}
                        </div>
                      </td>

                      <td>
                        {enr.class_name} ({enr.section})
                      </td>

                      <td>{enr.homeroom_teacher || '—'}</td>

                      <td className="mono">{enr.academic_year}</td>

                      <td className="mono">
                        {enr.enrolled_at || enr.created_at || '—'}
                      </td>

                      <td>
                        <Badge>{enr.status}</Badge>
                      </td>

                      {isAdmin && (
                        <td style={{ textAlign: 'right' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              gap: 6
                            }}
                          >
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEdit(enr)}
                            >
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
              onPageChange={(p) =>
                setFilters({ ...filters, page: p })
              }
            />
          </>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Update Enrollment' : 'Assign Student to Class'}
        maxWidth={480}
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
              form="enrollment-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editing
                  ? 'Update Enrollment'
                  : 'Assign Student'}
            </button>
          </>
        }
      >
        <form
          id="enrollment-form"
          onSubmit={handleSave}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14
          }}
        >
          {!editing && (
            <div className="form-field">
              <label className="form-label" htmlFor="enr-student">
                Student *
              </label>

              <select
                id="enr-student"
                className="form-select"
                value={form.studentId}
                onChange={(e) =>
                  setForm({ ...form, studentId: e.target.value })
                }
                required
              >
                <option value="">Select student...</option>

                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} {s.email ? `— ${s.email}` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="enr-class">
              Class *
            </label>

            <select
              id="enr-class"
              className="form-select"
              value={form.classId}
              onChange={(e) =>
                setForm({ ...form, classId: e.target.value })
              }
              required
            >
              <option value="">Select class...</option>

              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.section})
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="enr-year">
                Academic Year
              </label>

              <input
                id="enr-year"
                className="form-input"
                value={form.academicYear}
                onChange={(e) =>
                  setForm({
                    ...form,
                    academicYear: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="enr-status">
                Status
              </label>

              <select
                id="enr-status"
                className="form-select"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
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

      {/* DELETE CONFIRMATION */}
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
