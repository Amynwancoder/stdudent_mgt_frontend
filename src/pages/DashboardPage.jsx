import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  ClipboardList,
  GraduationCap,
  School,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Badge from '../components/UI/Badge.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import StatCard from '../components/UI/StatCard.jsx';

export default function DashboardPage() {
  const { user, isAdmin, isTeacher, isStudent } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/dashboard');
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) return <LoadingState message="Loading your academic dashboard..." rows={5} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.full_name}</h1>
          <p className="page-subtitle">
            {isAdmin && 'School-wide enrollment metrics, class performance, and academic operations.'}
            {isTeacher && 'Your assigned classes, subject schedules, and student assessment overview.'}
            {isStudent && 'Your enrolled class details, subjects, and recent examination performance.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {(isAdmin || isTeacher) && (
            <Link to="/results" className="btn btn-primary">
              <Award size={16} /> Record Exam Scores
            </Link>
          )}
          {isAdmin && (
            <Link to="/students" className="btn btn-secondary">
              <GraduationCap size={16} /> Manage Students
            </Link>
          )}
          {isStudent && (
            <Link to="/results" className="btn btn-primary">
              <Award size={16} /> View Full Transcript
            </Link>
          )}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={fetchDashboard} />

      {data && isAdmin && <AdminDashboard data={data} />}
      {data && isTeacher && <TeacherDashboard data={data} />}
      {data && isStudent && <StudentDashboard data={data} />}
    </div>
  );
}

function AdminDashboard({ data }) {
  const { stats = {}, gradeDistribution = [], classOverview = [], recentResults = [] } = data;
  const maxGradeCount = Math.max(1, ...gradeDistribution.map((g) => Number(g.count || 0)));

  return (
    <>
      <div className="stats-grid">
        <StatCard
          label="Active Students"
          value={stats.activeStudents ?? 0}
          hint={`${stats.totalStudents ?? 0} total registered`}
          icon={GraduationCap}
          tone="primary"
        />
        <StatCard
          label="Faculty Teachers"
          value={stats.activeTeachers ?? 0}
          hint="Active academic staff"
          icon={UserCheck}
          tone="info"
        />
        <StatCard
          label="Classes & Subjects"
          value={`${stats.totalClasses ?? 0} / ${stats.totalSubjects ?? 0}`}
          hint={`${stats.activeEnrollments ?? 0} active enrollments`}
          icon={School}
          tone="warning"
        />
        <StatCard
          label="School Exam Avg"
          value={stats.averagePerformance ? `${stats.averagePerformance}%` : '—'}
          hint={`${stats.totalResults ?? 0} graded records`}
          icon={TrendingUp}
          tone="success"
        />
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Class Capacity & Performance</h3>
            <Link to="/classes" style={{ fontSize: '0.84rem', color: 'var(--primary-500)', fontWeight: 600 }}>
              View all classes
            </Link>
          </div>
          {classOverview.length === 0 ? (
            <EmptyState title="No classes yet" description="Create classes to start assigning students and teachers." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Homeroom Teacher</th>
                    <th>Occupancy</th>
                    <th>Avg Score</th>
                  </tr>
                </thead>
                <tbody>
                  {classOverview.map((c) => {
                    const pct = c.capacity ? Math.min(100, Math.round((c.enrolled_count / c.capacity) * 100)) : 0;
                    return (
                      <tr key={c.id}>
                        <td>
                          <Link to={`/classes/${c.id}`} style={{ fontWeight: 600, color: 'var(--primary-500)' }}>
                            {c.name} ({c.section})
                          </Link>
                        </td>
                        <td>{c.teacher_name || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                        <td style={{ minWidth: 140 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                            <span>{c.enrolled_count}/{c.capacity}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                        <td className="mono">{c.avg_score ? `${c.avg_score}%` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Grade Distribution</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>All Assessments</span>
          </div>
          <div className="card-padded" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {gradeDistribution.length === 0 ? (
              <EmptyState title="No grades recorded" description="Examination scores will appear here once recorded." />
            ) : (
              gradeDistribution.map((g) => (
                <div key={g.grade} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40 }}>
                    <Badge>{g.grade}</Badge>
                  </div>
                  <div className="progress-track" style={{ flex: 1 }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.round((Number(g.count) / maxGradeCount) * 100)}%` }}
                    />
                  </div>
                  <span className="mono" style={{ width: 32, textAlign: 'right', fontWeight: 600 }}>
                    {g.count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <RecentResultsTable results={recentResults} />
    </>
  );
}

function TeacherDashboard({ data }) {
  const { stats = {}, assignedClasses = [], recentResults = [] } = data;

  return (
    <>
      <div className="stats-grid">
        <StatCard label="Assigned Classes" value={stats.assignedClassesCount ?? 0} icon={School} tone="primary" />
        <StatCard label="Subjects Taught" value={stats.subjectsCount ?? 0} icon={BookOpen} tone="info" />
        <StatCard label="Students Reached" value={stats.studentsCount ?? 0} icon={GraduationCap} tone="warning" />
        <StatCard
          label="Class Avg Score"
          value={stats.avgScore ? `${stats.avgScore}%` : '—'}
          hint={`Highest: ${stats.highestScore ? `${stats.highestScore}%` : '—'}`}
          icon={TrendingUp}
          tone="success"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">My Assigned Classes</h3>
          <Link to="/classes" style={{ fontSize: '0.84rem', color: 'var(--primary-500)', fontWeight: 600 }}>
            Explore all classes
          </Link>
        </div>
        {assignedClasses.length === 0 ? (
          <EmptyState
            title="No assigned classes yet"
            description="An administrator can assign you as a homeroom or subject teacher."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Room</th>
                  <th>Subjects Taught</th>
                  <th>Students</th>
                </tr>
              </thead>
              <tbody>
                {assignedClasses.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/classes/${c.id}`} style={{ fontWeight: 600, color: 'var(--primary-500)' }}>
                        {c.name} ({c.section})
                      </Link>
                    </td>
                    <td>{c.room || '—'}</td>
                    <td>{c.subjects_taught || 'Homeroom Supervisor'}</td>
                    <td className="mono">{c.enrolled_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <RecentResultsTable results={recentResults} />
    </>
  );
}

function StudentDashboard({ data }) {
  const { stats = {}, enrollments = [], classSubjects = [], recentResults = [] } = data;
  const activeEnrollment = enrollments.find((e) => e.status === 'active') || enrollments[0];

  return (
    <>
      <div className="stats-grid">
        <StatCard
          label="Current Class"
          value={activeEnrollment ? `${activeEnrollment.class_name}` : 'Unassigned'}
          hint={activeEnrollment ? `Section ${activeEnrollment.section} • ${activeEnrollment.room || 'Campus'}` : 'Contact admin for enrollment'}
          icon={School}
          tone="primary"
        />
        <StatCard
          label="Enrolled Subjects"
          value={classSubjects.length}
          hint="Active term courses"
          icon={BookOpen}
          tone="info"
        />
        <StatCard
          label="Overall Average"
          value={stats.averagePercentage ? `${stats.averagePercentage}%` : '—'}
          hint={`${stats.examsTaken ?? 0} exams graded`}
          icon={TrendingUp}
          tone="success"
        />
        <StatCard
          label="Highest Score"
          value={stats.highestPercentage ? `${stats.highestPercentage}%` : '—'}
          hint={`Lowest: ${stats.lowestPercentage ? `${stats.lowestPercentage}%` : '—'}`}
          icon={Award}
          tone="warning"
        />
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Subject Teachers</h3>
            <ClipboardList size={18} color="var(--text-muted)" />
          </div>
          {classSubjects.length === 0 ? (
            <EmptyState
              title="No subjects assigned"
              description="Once you are enrolled in a class, your subjects and instructors will appear here."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Subject</th>
                    <th>Credits</th>
                    <th>Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  {classSubjects.map((s) => (
                    <tr key={s.id}>
                      <td className="mono">{s.code}</td>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td className="mono">{s.credits}</td>
                      <td>{s.teacher_name || 'TBA'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Examination Results</h3>
            <Link to="/results" style={{ fontSize: '0.84rem', color: 'var(--primary-500)', fontWeight: 600 }}>
              Full transcript
            </Link>
          </div>
          {recentResults.length === 0 ? (
            <EmptyState title="No results published yet" description="Your examination scores will show here once graded." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Score</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {recentResults.slice(0, 6).map((r) => (
                    <tr key={r.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.subject_name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {r.term} • {r.assessment_type}
                        </div>
                      </td>
                      <td className="mono">
                        {r.score}/{r.max_score}
                      </td>
                      <td>
                        <Badge>{r.grade}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function RecentResultsTable({ results }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Recently Recorded Scores</h3>
        <Link to="/results" style={{ fontSize: '0.84rem', color: 'var(--primary-500)', fontWeight: 600 }}>
          View all results
        </Link>
      </div>
      {results.length === 0 ? (
        <EmptyState title="No examination scores yet" description="Scores recorded by teachers and admins appear here." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Assessment</th>
                <th>Score</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.student_name}</div>
                    <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                      {r.student_code}
                    </div>
                  </td>
                  <td>
                    {r.class_name} ({r.section})
                  </td>
                  <td>{r.subject_name}</td>
                  <td>
                    {r.term} • {r.assessment_type}
                  </td>
                  <td className="mono">
                    {r.score}/{r.max_score}
                  </td>
                  <td>
                    <Badge>{r.grade}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
