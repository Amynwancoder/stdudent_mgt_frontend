import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Plus, Trash2, Users } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Badge from '../components/UI/Badge.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import Modal from '../components/UI/Modal.jsx';

export default function ClassDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [classData, setClassData] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [subjectModal, setSubjectModal] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ subjectId: '', teacherId: '' });

  const [enrollModal, setEnrollModal] = useState(false);
  const [enrollStudentId, setEnrollStudentId] = useState('');

  const fetchClass = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/classes/${id}`);
      setClassData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load class details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchClass();
  }, [fetchClass]);

  useEffect(() => {
    if (isAdmin) {
      Promise.all([
        apiRequest('/subjects'),
        apiRequest('/teachers?limit=100'),
        apiRequest('/students?limit=100'),
      ])
        .then(([subRes, tchRes, stuRes]) => {
          setSubjects(subRes.data || []);
          setTeachers(tchRes.data || []);
          setStudentsList(stuRes.data || []);
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleAssignSubject = async (e) => {
    e.preventDefault();
    if (!subjectForm.subjectId) {
      toast.error('Please select a subject.');
      return;
    }
    try {
      await apiRequest(`/classes/${id}/subjects`, {
        method: 'POST',
        body: JSON.stringify(subjectForm),
      });
      toast.success('Subject assigned to class.');
      setSubjectModal(false);
      setSubjectForm({ subjectId: '', teacherId: '' });
      fetchClass();
    } catch (err) {
      toast.error(err.message || 'Failed to assign subject.');
    }
  };

  const handleRemoveSubject = async (subjectId) => {
    try {
      await apiRequest(`/classes/${id}/subjects/${subjectId}`, { method: 'DELETE' });
      toast.success('Subject removed from class.');
      fetchClass();
    } catch (err) {
      toast.error(err.message || 'Failed to remove subject.');
    }
  };

  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!enrollStudentId) {
      toast.error('Select a student to enroll.');
      return;
    }
    try {
      await apiRequest('/enrollments', {
        method: 'POST',
        body: JSON.stringify({
          studentId: enrollStudentId,
          classId: Number(id),
          academicYear: classData?.academic_year || '2026/2027',
        }),
      });
      toast.success('Student enrolled into class.');
      setEnrollModal(false);
      setEnrollStudentId('');
      fetchClass();
    } catch (err) {
      toast.error(err.message || 'Failed to enroll student.');
    }
  };

  if (loading) return <LoadingState message="Loading class details..." rows={5} />;

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Link to="/classes" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>
          <ArrowLeft size={16} /> Back to Classes
        </Link>
        <ErrorBanner message={error} onRetry={fetchClass} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <Link to="/classes" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--primary-500)', fontWeight: 600, marginBottom: 8 }}>
            <ArrowLeft size={15} /> Back to Classes
          </Link>
          <h1 className="page-title">
            {classData.name} ({classData.section})
          </h1>
          <p className="page-subtitle">
            Academic Year {classData.academic_year} • {classData.room || 'Room TBA'} • Homeroom:{' '}
            <strong>{classData.teacher_name || 'Unassigned'}</strong>
          </p>
        </div>

        {isAdmin && (
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setSubjectModal(true)}>
              <Plus size={16} /> Assign Subject
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setEnrollModal(true)}>
              <Plus size={16} /> Enroll Student
            </button>
          </div>
        )}
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} /> Enrolled Students ({classData.students?.length || 0}/{classData.capacity})
            </h3>
          </div>
          {!classData.students?.length ? (
            <EmptyState title="No students enrolled" description="Enroll students into this class to build the roster." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {classData.students.map((s) => (
                    <tr key={s.enrollment_id}>
                      <td className="mono">{s.student_code}</td>
                      <td>
                        <Link to={`/students/${s.student_id}`} style={{ fontWeight: 600, color: 'var(--primary-500)' }}>
                          {s.full_name}
                        </Link>
                      </td>
                      <td>
                        <Badge>{s.enrollment_status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={18} /> Class Subjects ({classData.subjects?.length || 0})
            </h3>
          </div>
          {!classData.subjects?.length ? (
            <EmptyState title="No subjects assigned" description="Assign subjects and teachers to this class." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Teacher</th>
                    {isAdmin && <th style={{ textAlign: 'right' }}>Remove</th>}
                  </tr>
                </thead>
                <tbody>
                  {classData.subjects.map((sub) => (
                    <tr key={sub.assignment_id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{sub.name}</div>
                        <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{sub.code}</div>
                      </td>
                      <td>{sub.teacher_name || <span style={{ color: 'var(--text-muted)' }}>TBA</span>}</td>
                      {isAdmin && (
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger-text)' }}
                            onClick={() => handleRemoveSubject(sub.subject_id)}
                            aria-label={`Remove ${sub.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={subjectModal}
        onClose={() => setSubjectModal(false)}
        title="Assign Subject to Class"
        maxWidth={460}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setSubjectModal(false)}>Cancel</button>
            <button type="submit" form="assign-sub-form" className="btn btn-primary">Assign</button>
          </>
        }
      >
        <form id="assign-sub-form" onSubmit={handleAssignSubject} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-field">
            <label className="form-label" htmlFor="as-sub">Subject *</label>
            <select
              id="as-sub"
              className="form-select"
              value={subjectForm.subjectId}
              onChange={(e) => setSubjectForm({ ...subjectForm, subjectId: e.target.value })}
            >
              <option value="">Select subject...</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="as-tch">Assigned Teacher</label>
            <select
              id="as-tch"
              className="form-select"
              value={subjectForm.teacherId}
              onChange={(e) => setSubjectForm({ ...subjectForm, teacherId: e.target.value })}
            >
              <option value="">Select teacher (optional)</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.full_name} ({t.department})</option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={enrollModal}
        onClose={() => setEnrollModal(false)}
        title="Enroll Student in Class"
        maxWidth={460}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEnrollModal(false)}>Cancel</button>
            <button type="submit" form="enroll-cls-form" className="btn btn-primary">Enroll Student</button>
          </>
        }
      >
        <form id="enroll-cls-form" onSubmit={handleEnrollStudent} className="form-field">
          <label className="form-label" htmlFor="enr-stu">Student *</label>
          <select
            id="enr-stu"
            className="form-select"
            value={enrollStudentId}
            onChange={(e) => setEnrollStudentId(e.target.value)}
          >
            <option value="">Choose a student...</option>
            {studentsList.map((s) => (
              <option key={s.id} value={s.id}>{s.student_code} — {s.full_name}</option>
            ))}
          </select>
        </form>
      </Modal>
    </div>
  );
}
