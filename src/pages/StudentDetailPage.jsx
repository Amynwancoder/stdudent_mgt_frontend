
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Mail,
  MapPin,
  Phone,
  User,
  CalendarDays,
} from 'lucide-react';

import ApiUrl from '../constants/ApiUrl';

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
      const response = await fetch(`${ApiUrl.STUDENTS}/${id}`);

      const res = await response.json();

      if (!response.ok || !res.success) {
        throw new Error(res.message || 'Failed to load student profile.');
      }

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

  if (loading) {
    return <LoadingState message="Loading student profile..." rows={5} />;
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Link
          to="/students"
          className="btn btn-secondary"
          style={{ alignSelf: 'flex-start' }}
        >
          <ArrowLeft size={16} />
          Back to Students
        </Link>

        <ErrorBanner message={error} onRetry={fetchStudent} />
      </div>
    );
  }

  if (!student) {
    return <EmptyState title="Student information not found." />;
  }

  const {
    enrollments = [],
    results = [],
    summary = {},
  } = student;

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatScore = (score) => {
    return score !== null && score !== undefined
      ? `${score}%`
      : '—';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <Link
            to="/students"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.85rem',
              color: 'var(--primary-500)',
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            <ArrowLeft size={15} />
            Back to Students
          </Link>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <h1 className="page-title">{student.full_name}</h1>
            <Badge>{student.enrollment_status || 'Not Enrolled'}</Badge>
          </div>

          <p className="page-subtitle">
            Student ID: {student.id}
          </p>
        </div>
      </div>

      {/* STUDENT STATISTICS */}
      <div className="stats-grid">
        <StatCard
          label="Exams Taken"
          value={summary.totalExams ?? 0}
          icon={BookOpen}
          tone="primary"
        />

        <StatCard
          label="Average Score"
          value={formatScore(summary.averageScore)}
          icon={Award}
          tone="success"
        />

        <StatCard
          label="Highest Score"
          value={formatScore(summary.highestScore)}
          icon={Award}
          tone="info"
        />

        <StatCard
          label="Enrollments"
          value={enrollments.length}
          icon={User}
          tone="warning"
        />
      </div>

      {/* PERSONAL INFORMATION AND ENROLLMENT HISTORY */}
      <div className="two-col-grid">

        {/* PERSONAL INFORMATION */}
        <div
          className="card card-padded"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <h3 className="card-title">
            Personal & Guardian Information
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 18,
              fontSize: '0.9rem',
            }}
          >
            <div>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Full Name
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                  fontWeight: 600,
                }}
              >
                <User size={14} color="var(--text-muted)" />
                {student.full_name || '—'}
              </div>
            </div>

            <div>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Email Address
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                }}
              >
                <Mail size={14} color="var(--text-muted)" />
                {student.email || '—'}
              </div>
            </div>

            <div>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Phone Number
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                }}
              >
                <Phone size={14} color="var(--text-muted)" />
                {student.phone || '—'}
              </div>
            </div>

            <div>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Registration Date
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                }}
              >
                <CalendarDays size={14} color="var(--text-muted)" />
                {formatDate(student.created_at)}
              </div>
            </div>

            <div>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Guardian Name
              </div>

              <div style={{ marginTop: 5 }}>
                {student.guardian_name || '—'}
              </div>
            </div>

            <div>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Guardian Phone
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                }}
              >
                <Phone size={14} color="var(--text-muted)" />
                {student.guardian_phone || '—'}
              </div>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <div
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                }}
              >
                Home Address
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 5,
                }}
              >
                <MapPin size={14} color="var(--text-muted)" />
                {student.address || '—'}
              </div>
            </div>
          </div>
        </div>

        {/* ENROLLMENT HISTORY */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              Class Enrollment History
            </h3>
          </div>

          {enrollments.length === 0 ? (
            <EmptyState title="Not enrolled in any class" />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Academic Year</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {enrollments.map((enrollment) => (
                    <tr key={enrollment.id}>
                      <td>
                        <Link
                          to={`/classes/${enrollment.class_id}`}
                          style={{
                            fontWeight: 600,
                            color: 'var(--primary-500)',
                          }}
                        >
                          {enrollment.class_name} ({enrollment.section})
                        </Link>
                      </td>

                      <td className="mono">
                        {enrollment.academic_year}
                      </td>

                      <td>
                        <Badge>{enrollment.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* EXAMINATION TRANSCRIPT */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            Examination Transcript
          </h3>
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
                {results.map((result) => (
                  <tr key={result.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {result.subject_name}
                      </div>

                      <div
                        className="mono"
                        style={{
                          fontSize: '0.76rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {result.subject_code}
                      </div>
                    </td>

                    <td>
                      {result.class_name} ({result.section})
                    </td>

                    <td>
                      {result.term} • {result.assessment_type}
                    </td>

                    <td className="mono">
                      {result.score}/{result.max_score}
                    </td>

                    <td>
                      <Badge>{result.grade || '—'}</Badge>
                    </td>

                    <td>{result.remarks || '—'}</td>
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
