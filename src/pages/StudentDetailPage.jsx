import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, BookOpen, Mail, MapPin, Phone, User } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import Badge from '../components/UI/Badge.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import StatCard from '../components/UI/StatCard.jsx';

export default function StudentDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/students/${id}`);
      setStudent(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load student profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  if (loading) return <LoadingState message="Loading student profile..." rows={5} />;

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Link to="/students" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>
          <ArrowLeft size={16} /> Back to Students
        </Link>
        <ErrorBanner message={error} onRetry={fetchStudent} />
      </div>
    );
  }

  const { enrollments = [], results = [], summary = {} } = student || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <Link to="/students" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--primary-500)', fontWeight: 600, marginBottom: 8 }}>
            <ArrowLeft size={15} /> Back to Students
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 className="page-title">{student.full_name}</h1>
            <Badge>{student.enrollment_status}</Badge>
          </div>
          <p className="page-subtitle mono">{student.student_code}</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Exams Taken" value={summary.totalExams ?? 0} icon={BookOpen} tone="primary" />
        <StatCard label="Average Score" value={summary.averageScore ? `${summary.averageScore}%` : '—'} icon={Award} tone="success" />
        <StatCard label="Highest Score" value={summary.highestScore ? `${summary.highestScore}%` : '—'} icon={Award} tone="info" />
        <StatCard label="Enrollments" value={enrollments.length} icon={User} tone="warning" />
      </div>

      <div className="two-col-grid">
        <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 className="card-title">Personal & Guardian Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, fontSize: '0.9rem' }}>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Email</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                <Mail size={14} color="var(--text-muted)" /> {student.email}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Gender & DOB</div>
              <div style={{ marginTop: 3, textTransform: 'capitalize' }}>
                {student.gender || '—'} • {student.date_of_birth ? String(student.date_of_birth).slice(0, 10) : '—'}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Guardian</div>
              <div style={{ marginTop: 3 }}>{student.guardian_name || '—'}</div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Guardian Phone</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                <Phone size={14} color="var(--text-muted)" /> {student.guardian_phone || '—'}
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Address</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                <MapPin size={14} color="var(--text-muted)" /> {student.address || '—'}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Class Enrollment History</h3>
          </div>
          {enrollments.length === 0 ? (
            <EmptyState title="Not enrolled in any class" />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Year</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <Link to={`/classes/${e.class_id}`} style={{ fontWeight: 600, color: 'var(--primary-500)' }}>
                          {e.class_name} ({e.section})
                        </Link>
                      </td>
                      <td className="mono">{e.academic_year}</td>
                      <td>
                        <Badge>{e.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Examination Transcript</h3>
        </div>
        {results.length === 0 ? (
          <EmptyState title="No examination results recorded yet" />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Class</th>
                  <th>Term & Type</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.subject_name}</div>
                      <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {r.subject_code}
                      </div>
                    </td>
                    <td>{r.class_name} ({r.section})</td>
                    <td>{r.term} • {r.assessment_type}</td>
                    <td className="mono">{r.score}/{r.max_score}</td>
                    <td><Badge>{r.grade}</Badge></td>
                    <td>{r.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
