import { useCallback, useEffect, useState } from 'react';
import { Award, Pencil, Plus, Search, Trash2, TrendingUp } from 'lucide-react';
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
import StatCard from '../components/UI/StatCard.jsx';

const EMPTY_FORM = {
  studentId: '',
  classId: '',
  subjectId: '',
  term: 'Term 1',
  assessmentType: 'Midterm Exam',
  score: '',
  maxScore: 100,
  remarks: '',
  examDate: new Date().toISOString().slice(0, 10),
};

export default function ResultsPage() {
  const { isAdmin, isTeacher, isStudent } = useAuth();
  const canEdit = isAdmin || isTeacher;
  const toast = useToast();

  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState({});
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', classId: '', subjectId: '', term: '', grade: '', page: 1 });

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/results${buildQueryString({ ...filters, limit: 15 })}`);
      setResults(res.data || []);
      setSummary(res.summary || {});
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load examination results.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(fetchResults, 180);
    return () => clearTimeout(t);
  }, [fetchResults]);

  useEffect(() => {
    apiRequest('/classes').then((r) => setClasses(r.data || [])).catch(() => {});
    apiRequest('/subjects').then((r) => setSubjects(r.data || [])).catch(() => {});
    if (canEdit) {
      apiRequest('/students?limit=100').then((r) => setStudents(r.data || [])).catch(() => {});
    }
  }, [canEdit]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      studentId: r.student_id,
      classId: r.class_id,
      subjectId: r.subject_id,
      term: r.term,
      assessmentType: r.assessment_type,
      score: r.score,
      maxScore: r.max_score,
      remarks: r.remarks || '',
      examDate: r.exam_date ? String(r.exam_date).slice(0, 10) : '',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!editing && !form.studentId) errs.studentId = 'Select a student.';
    if (!editing && !form.classId) errs.classId = 'Select a class.';
    if (!editing && !form.subjectId) errs.subjectId = 'Select a subject.';
    const s = Number(form.score);
    const m = Number(form.maxScore);
    if (form.score === '' || Number.isNaN(s) || s < 0) errs.score = 'Enter a valid non-negative score.';
    if (Number.isNaN(m) || m <= 0) errs.maxScore = 'Max score must be greater than 0.';
    if (!errs.score && !errs.maxScore && s > m) errs.score = `Score cannot exceed ${m}.`;
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/results/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Examination result updated.');
      } else {
        await apiRequest('/results', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Examination score recorded.');
      }
      setModalOpen(false);
      fetchResults();
    } catch (err) {
      toast.error(err.message || 'Failed to save result.');
      if (err.errors) setFormErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/results/${deleteTarget.id}`, { method: 'DELETE' });
      toast.success('Result deleted.');
      setDeleteTarget(null);
      fetchResults();
    } catch (err) {
      toast.error(err.message || 'Failed to delete result.');
    } finally {
      setDeleting(false);
    }
  };

  const handleStudentSelect = (studentId) => {
    const selected = students.find((s) => String(s.id) === String(studentId));
    setForm((prev) => ({
      ...prev,
      studentId,
      classId: selected?.current_class_id ? String(selected.current_class_id) : prev.classId,
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isStudent ? 'My Examination Transcript' : 'Examination Results'}</h1>
          <p className="page-subtitle">
            {isStudent
              ? 'View your published scores, letter grades, and instructor remarks.'
              : 'Record, filter, and review student examination scores with automatic grade calculation.'}
          </p>
        </div>
        {canEdit && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={17} /> Record Score
          </button>
        )}
      </div>

      <div className="stats-grid">
        <StatCard label="Matching Records" value={summary.total ?? 0} icon={Award} tone="primary" />
        <StatCard
          label="Average Percentage"
          value={summary.averagePercentage ? `${summary.averagePercentage}%` : '—'}
          icon={TrendingUp}
          tone="success"
        />
        <StatCard
          label="Highest Score"
          value={summary.highestPercentage ? `${summary.highestPercentage}%` : '—'}
          icon={Award}
          tone="info"
        />
        <StatCard
          label="Lowest Score"
          value={summary.lowestPercentage ? `${summary.lowestPercentage}%` : '—'}
          icon={Award}
          tone="warning"
        />
      </div>

      <div className="card card-padded">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder={isStudent ? 'Search subject name or code...' : 'Search student or subject...'}
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              />
            </div>

            {!isStudent && (
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 165 }}
                value={filters.classId}
                onChange={(e) => setFilters({ ...filters, classId: e.target.value, page: 1 })}
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
                ))}
              </select>
            )}

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 165 }}
              value={filters.subjectId}
              onChange={(e) => setFilters({ ...filters, subjectId: e.target.value, page: 1 })}
            >
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 130 }}
              value={filters.term}
              onChange={(e) => setFilters({ ...filters, term: e.target.value, page: 1 })}
            >
              <option value="">All Terms</option>
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 125 }}
              value={filters.grade}
              onChange={(e) => setFilters({ ...filters, grade: e.target.value, page: 1 })}
            >
              <option value="">All Grades</option>
              {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={fetchResults} />

      {loading ? (
        <LoadingState message="Loading examination results..." rows={6} />
      ) : (
        <div className="card">
          {results.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No examination results found"
              description="Adjust your filters or record a new examination score."
            />
          ) : (
            <>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      {!isStudent && <th>Student</th>}
                      <th>Subject</th>
                      <th>Class</th>
                      <th>Term / Assessment</th>
                      <th>Score</th>
                      <th>Grade</th>
                      <th>Remarks</th>
                      {canEdit && <th style={{ textAlign: 'right' }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => {
                      const pct = r.max_score ? Math.round((Number(r.score) / Number(r.max_score)) * 100) : 0;
                      return (
                        <tr key={r.id}>
                          {!isStudent && (
                            <td>
                              <div style={{ fontWeight: 600 }}>{r.student_name}</div>
                              <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                                {r.student_code}
                              </div>
                            </td>
                          )}
                          <td>
                            <div style={{ fontWeight: 600 }}>{r.subject_name}</div>
                            <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              {r.subject_code}
                            </div>
                          </td>
                          <td>{r.class_name} ({r.section})</td>
                          <td>
                            <div>{r.term}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.assessment_type}</div>
                          </td>
                          <td>
                            <div className="mono" style={{ fontWeight: 600 }}>
                              {r.score}/{r.max_score} ({pct}%)
                            </div>
                          </td>
                          <td><Badge>{r.grade}</Badge></td>
                          <td style={{ color: 'var(--text-secondary)' }}>{r.remarks || '—'}</td>
                          {canEdit && (
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: 6 }}>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{ color: 'var(--danger-text)' }}
                                  onClick={() => setDeleteTarget(r)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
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
        title={editing ? 'Update Examination Score' : 'Record Examination Score'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="result-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Score' : 'Save Score'}
            </button>
          </>
        }
      >
        <form id="result-form" onSubmit={handleSave} className="form-grid" noValidate>
          {!editing && (
            <>
              <div className="form-field full-span">
                <label className="form-label" htmlFor="res-stu">Student *</label>
                <select
                  id="res-stu"
                  className={`form-select ${formErrors.studentId ? 'has-error' : ''}`}
                  value={form.studentId}
                  onChange={(e) => handleStudentSelect(e.target.value)}
                >
                  <option value="">Select student...</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.student_code} — {s.full_name} {s.current_class_name ? `(${s.current_class_name})` : ''}
                    </option>
                  ))}
                </select>
                {formErrors.studentId && <span className="field-error">{formErrors.studentId}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="res-cls">Class *</label>
                <select
                  id="res-cls"
                  className={`form-select ${formErrors.classId ? 'has-error' : ''}`}
                  value={form.classId}
                  onChange={(e) => setForm({ ...form, classId: e.target.value })}
                >
                  <option value="">Select class...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
                  ))}
                </select>
                {formErrors.classId && <span className="field-error">{formErrors.classId}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="res-sub">Subject *</label>
                <select
                  id="res-sub"
                  className={`form-select ${formErrors.subjectId ? 'has-error' : ''}`}
                  value={form.subjectId}
                  onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                >
                  <option value="">Select subject...</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
                  ))}
                </select>
                {formErrors.subjectId && <span className="field-error">{formErrors.subjectId}</span>}
              </div>
            </>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="res-term">Term</label>
            <select
              id="res-term"
              className="form-select"
              value={form.term}
              onChange={(e) => setForm({ ...form, term: e.target.value })}
            >
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="res-type">Assessment Type</label>
            <select
              id="res-type"
              className="form-select"
              value={form.assessmentType}
              onChange={(e) => setForm({ ...form, assessmentType: e.target.value })}
            >
              <option value="Midterm Exam">Midterm Exam</option>
              <option value="Final Exam">Final Exam</option>
              <option value="Continuous Assessment">Continuous Assessment</option>
              <option value="Lab Practical">Lab Practical</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="res-score">Score *</label>
            <input
              id="res-score"
              type="number"
              step="0.5"
              className={`form-input ${formErrors.score ? 'has-error' : ''}`}
              value={form.score}
              onChange={(e) => setForm({ ...form, score: e.target.value })}
              placeholder="e.g. 88"
            />
            {formErrors.score && <span className="field-error">{formErrors.score}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="res-max">Max Score</label>
            <input
              id="res-max"
              type="number"
              className={`form-input ${formErrors.maxScore ? 'has-error' : ''}`}
              value={form.maxScore}
              onChange={(e) => setForm({ ...form, maxScore: e.target.value })}
            />
            {formErrors.maxScore && <span className="field-error">{formErrors.maxScore}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="res-date">Exam Date</label>
            <input
              id="res-date"
              type="date"
              className="form-input"
              value={form.examDate}
              onChange={(e) => setForm({ ...form, examDate: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="res-remarks">Remarks (auto-filled if empty)</label>
            <input
              id="res-remarks"
              className="form-input"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              placeholder="e.g. Strong analytical work"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Examination Result"
        message={`Remove ${deleteTarget?.subject_name} score for ${deleteTarget?.student_name}?`}
      />
    </div>
  );
}
