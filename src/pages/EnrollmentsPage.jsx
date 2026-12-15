
import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Badge from '../components/UI/Badge.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import Modal from '../components/UI/Modal.jsx';
import Pagination from '../components/UI/Pagination.jsx';

const STORAGE_KEY = 'student_portal_enrollments';

const demoStudents = [
  { id: 1, student_code: 'STU001', full_name: 'John Smith' },
  { id: 2, student_code: 'STU002', full_name: 'Mary Johnson' },
  { id: 3, student_code: 'STU003', full_name: 'David Williams' },
  { id: 4, student_code: 'STU004', full_name: 'Sarah Brown' },
  { id: 5, student_code: 'STU005', full_name: 'Peter Davis' }
];

const demoClasses = [
  { id: 1, name: 'JSS 1', section: 'A', homeroom_teacher: 'Mr. James', capacity: 40 },
  { id: 2, name: 'JSS 1', section: 'B', homeroom_teacher: 'Mrs. Grace', capacity: 40 },
  { id: 3, name: 'JSS 2', section: 'A', homeroom_teacher: 'Mr. David', capacity: 40 },
  { id: 4, name: 'JSS 3', section: 'A', homeroom_teacher: 'Mrs. Esther', capacity: 40 },
  { id: 5, name: 'SS 1', section: 'A', homeroom_teacher: 'Mr. Michael', capacity: 35 }
];

const initialEnrollments = [
  {
    id: 1,
    student_id: 1,
    student_name: 'John Smith',
    student_code: 'STU001',
    class_id: 1,
    class_name: 'JSS 1',
    section: 'A',
    homeroom_teacher: 'Mr. James',
    academic_year: '2026/2027',
    enrolled_at: '2026-09-10',
    status: 'active'
  },
  {
    id: 2,
    student_id: 2,
    student_name: 'Mary Johnson',
    student_code: 'STU002',
    class_id: 2,
    class_name: 'JSS 1',
    section: 'B',
    homeroom_teacher: 'Mrs. Grace',
    academic_year: '2026/2027',
    enrolled_at: '2026-09-11',
    status: 'active'
  },
  {
    id: 3,
    student_id: 3,
    student_name: 'David Williams',
    student_code: 'STU003',
    class_id: 3,
    class_name: 'JSS 2',
    section: 'A',
    homeroom_teacher: 'Mr. David',
    academic_year: '2026/2027',
    enrolled_at: '2026-09-12',
    status: 'active'
  },
  {
    id: 4,
    student_id: 4,
    student_name: 'Sarah Brown',
    student_code: 'STU004',
    class_id: 4,
    class_name: 'JSS 3',
    section: 'A',
    homeroom_teacher: 'Mrs. Esther',
    academic_year: '2025/2026',
    enrolled_at: '2025-09-08',
    status: 'completed'
  }
];

export default function EnrollmentsPage() {
  const role = localStorage.getItem('userRole') || 'student';
  const isAdmin = role === 'admin' || role === 'administrator';
  const isStudent = role === 'student';

  const [enrollments, setEnrollments] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialEnrollments;
    } catch {
      return initialEnrollments;
    }
  });

  const [filters, setFilters] = useState({
    search: '',
    classId: '',
    status: '',
    page: 1
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    studentId: '',
    classId: '',
    academicYear: '2026/2027',
    status: 'active'
  });

  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');

  const [students] = useState(demoStudents);
  const [classes] = useState(demoClasses);

  // SAVE ENROLLMENTS IN BROWSER STORAGE
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(enrollments));
  }, [enrollments]);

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
  const totalPages = Math.max(1, Math.ceil(filteredEnrollments.length / limit));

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
  const handleSave = (e) => {
    e.preventDefault();
    setMessage('');

    if (!editing && (!form.studentId || !form.classId)) {
      setMessage('Please select both student and class.');
      return;
    }

    if (!form.classId) {
      setMessage('Please select a class.');
      return;
    }

    setSaving(true);

    const selectedClass = classes.find(
      (c) => String(c.id) === String(form.classId)
    );

    if (!selectedClass) {
      setMessage('Selected class was not found.');
      setSaving(false);
      return;
    }

    if (editing) {
      setEnrollments((prev) =>
        prev.map((enr) =>
          enr.id === editing.id
            ? {
                ...enr,
                class_id: selectedClass.id,
                class_name: selectedClass.name,
                section: selectedClass.section,
                homeroom_teacher: selectedClass.homeroom_teacher,
                academic_year: form.academicYear,
                status: form.status
              }
            : enr
        )
      );

      setMessage('Enrollment updated successfully.');
    } else {
      const selectedStudent = students.find(
        (s) => String(s.id) === String(form.studentId)
      );

      if (!selectedStudent) {
        setMessage('Please select a valid student.');
        setSaving(false);
        return;
      }

      const alreadyEnrolled = enrollments.some(
        (enr) =>
          String(enr.student_id) === String(selectedStudent.id) &&
          String(enr.academic_year) === String(form.academicYear)
      );

      if (alreadyEnrolled) {
        setMessage('This student already has an enrollment for this academic year.');
        setSaving(false);
        return;
      }

      const newEnrollment = {
        id: Date.now(),
        student_id: selectedStudent.id,
        student_name: selectedStudent.full_name,
        student_code: selectedStudent.student_code,
        class_id: selectedClass.id,
        class_name: selectedClass.name,
        section: selectedClass.section,
        homeroom_teacher: selectedClass.homeroom_teacher,
        academic_year: form.academicYear,
        enrolled_at: new Date().toISOString().slice(0, 10),
        status: form.status
      };

      setEnrollments((prev) => [newEnrollment, ...prev]);
      setMessage('Student assigned to class successfully.');
    }

    setSaving(false);
    setModalOpen(false);
  };

  // DELETE ENROLLMENT
  const handleDelete = () => {
    if (!deleteTarget) return;

    setDeleting(true);

    setEnrollments((prev) =>
      prev.filter((enr) => enr.id !== deleteTarget.id)
    );

    setDeleteTarget(null);
    setDeleting(false);
    setMessage('Enrollment removed successfully.');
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
        <div style={{
          padding: 12,
          borderRadius: 8,
          background: '#dcfce7',
          color: '#166534'
        }}>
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
        {paginatedEnrollments.length === 0 ? (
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
                          {enr.student_code}
                        </div>
                      </td>

                      <td>
                        {enr.class_name} ({enr.section})
                      </td>

                      <td>{enr.homeroom_teacher || '—'}</td>

                      <td className="mono">{enr.academic_year}</td>

                      <td className="mono">
                        {enr.enrolled_at || '—'}
                      </td>

                      <td>
                        <Badge>{enr.status}</Badge>
                      </td>

                      {isAdmin && (
                        <td style={{ textAlign: 'right' }}>
                          <div style={{
                            display: 'inline-flex',
                            gap: 6
                          }}>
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
                    {s.student_code} — {s.full_name}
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
        title="Remove Enrollments"
        message={`Remove ${deleteTarget?.student_name} from ${deleteTarget?.class_name}?`}
      />

    </div>
  );
}
