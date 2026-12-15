
import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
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

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [filters, setFilters] = useState({
    search: '',
    classId: '',
    subjectId: '',
    term: '',
    grade: '',
    page: 1,
  });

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

  // COMMON API RESPONSE HANDLER
  const handleResponse = async (response) => {
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Something went wrong.');
    }

    return data;
  };

  // BUILD QUERY STRING
  const buildQuery = (values) => {
    const params = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (
        value !== '' &&
        value !== null &&
        value !== undefined
      ) {
        params.append(key, value);
      }
    });

    return params.toString();
  };

  // FETCH RESULTS
  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const query = buildQuery({
        ...filters,
        limit: 15,
      });

      const response = await fetch(
        `${ApiUrl.RESULTS}?${query}`
      );

      const res = await handleResponse(response);

      setResults(res.data || []);
      setSummary(res.summary || {});

      setPagination(
        res.pagination || {
          page: 1,
          totalPages: 1,
          total: 0,
        }
      );
    } catch (err) {
      setError(
        err.message || 'Failed to load examination results.'
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchResults();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchResults]);

  // FETCH CLASSES, SUBJECTS AND STUDENTS
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [classResponse, subjectResponse] =
          await Promise.all([
            fetch(ApiUrl.CLASSES),
            fetch(ApiUrl.SUBJECTS),
          ]);

        const classData = await handleResponse(classResponse);
        const subjectData = await handleResponse(subjectResponse);

        setClasses(classData.data || []);
        setSubjects(subjectData.data || []);

        if (canEdit) {
          const studentResponse = await fetch(
            `${ApiUrl.STUDENTS}?limit=100`
          );

          const studentData = await handleResponse(studentResponse);

          setStudents(studentData.data || []);
        }
      } catch (err) {
        toast.error(
          err.message || 'Unable to load form information.'
        );
      }
    };

    fetchOptions();
  }, [canEdit]);

  // OPEN CREATE MODAL
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const openEdit = (result) => {
    setEditing(result);

    setForm({
      studentId: String(result.student_id),
      classId: String(result.class_id),
      subjectId: String(result.subject_id),
      term: result.term,
      assessmentType: result.assessment_type,
      score: result.score,
      maxScore: result.max_score,
      remarks: result.remarks || '',
      examDate: result.exam_date
        ? String(result.exam_date).slice(0, 10)
        : '',
    });

    setFormErrors({});
    setModalOpen(true);
  };

  // VALIDATE FORM
  const validate = () => {
    const errors = {};

    if (!editing && !form.studentId) {
      errors.studentId = 'Select a student.';
    }

    if (!editing && !form.classId) {
      errors.classId = 'Select a class.';
    }

    if (!editing && !form.subjectId) {
      errors.subjectId = 'Select a subject.';
    }

    const score = Number(form.score);
    const maxScore = Number(form.maxScore);

    if (
      form.score === '' ||
      !Number.isFinite(score) ||
      score < 0
    ) {
      errors.score = 'Enter a valid non-negative score.';
    }

    if (
      form.maxScore === '' ||
      !Number.isFinite(maxScore) ||
      maxScore <= 0
    ) {
      errors.maxScore = 'Maximum score must be greater than 0.';
    }

    if (
      !errors.score &&
      !errors.maxScore &&
      score > maxScore
    ) {
      errors.score = `Score cannot exceed ${maxScore}.`;
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // SAVE RESULT
  const handleSave = async (event) => {
    event.preventDefault();

    if (!validate()) return;

    setSaving(true);

    try {
      const url = editing
        ? `${ApiUrl.RESULTS}/${editing.id}`
        : ApiUrl.RESULTS;

      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const res = await handleResponse(response);

      toast.success(
        editing
          ? 'Examination result updated successfully.'
          : 'Examination score recorded successfully.'
      );

      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);

      await fetchResults();
    } catch (err) {
      toast.error(err.message || 'Failed to save result.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE RESULT
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `${ApiUrl.RESULTS}/${deleteTarget.id}`,
        {
          method: 'DELETE',
        }
      );

      await handleResponse(response);

      toast.success('Examination result deleted successfully.');

      setDeleteTarget(null);

      await fetchResults();
    } catch (err) {
      toast.error(err.message || 'Failed to delete result.');
    } finally {
      setDeleting(false);
    }
  };

  // SELECT STUDENT
  const handleStudentSelect = (studentId) => {
    const selected = students.find(
      (student) => String(student.id) === String(studentId)
    );

    setForm((previous) => ({
      ...previous,
      studentId,
      classId: selected?.class_id
        ? String(selected.class_id)
        : '',
      subjectId: '',
    }));
  };

  // FILTER SUBJECTS BY SELECTED CLASS
  const assignedSubjects = subjects.filter((subject) => {
    if (!form.classId) return false;

    return (
      Number(subject.class_id) === Number(form.classId)
    );
  });

  // PERCENTAGE FORMAT
  const formatPercentage = (value) => {
    if (value === null || value === undefined) return '—';

    return `${Number(value).toFixed(2)}%`;
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
    >
      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isStudent
              ? 'My Examination Transcript'
              : 'Examination Results'}
          </h1>

          <p className="page-subtitle">
            {isStudent
              ? 'View your examination scores, grades and instructor remarks.'
              : 'Record, filter and review student examination scores with automatic grade calculation.'}
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            <Plus size={17} />
            Record Score
          </button>
        )}
      </div>

      {/* STATISTICS */}
      <div className="stats-grid">
        <StatCard
          label="Matching Records"
          value={summary.total ?? 0}
          icon={Award}
          tone="primary"
        />

        <StatCard
          label="Average Percentage"
          value={formatPercentage(summary.averagePercentage)}
          icon={TrendingUp}
          tone="success"
        />

        <StatCard
          label="Highest Score"
          value={formatPercentage(summary.highestPercentage)}
          icon={Award}
          tone="info"
        />

        <StatCard
          label="Lowest Score"
          value={formatPercentage(summary.lowestPercentage)}
          icon={Award}
          tone="warning"
        />
      </div>

      {/* FILTERS */}
      <div className="card card-padded">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />

              <input
                type="text"
                className="form-input"
                placeholder={
                  isStudent
                    ? 'Search subject name or code...'
                    : 'Search student or subject...'
                }
                value={filters.search}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    search: event.target.value,
                    page: 1,
                  })
                }
              />
            </div>

            {!isStudent && (
              <select
                className="form-select"
                style={{
                  width: 'auto',
                  minWidth: 165,
                }}
                value={filters.classId}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    classId: event.target.value,
                    page: 1,
                  })
                }
              >
                <option value="">All Classes</option>

                {classes.map((classItem) => (
                  <option
                    key={classItem.id}
                    value={classItem.id}
                  >
                    {classItem.name} ({classItem.section})
                  </option>
                ))}
              </select>
            )}

            <select
              className="form-select"
              style={{
                width: 'auto',
                minWidth: 165,
              }}
              value={filters.subjectId}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  subjectId: event.target.value,
                  page: 1,
                })
              }
            >
              <option value="">All Subjects</option>

              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{
                width: 'auto',
                minWidth: 130,
              }}
              value={filters.term}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  term: event.target.value,
                  page: 1,
                })
              }
            >
              <option value="">All Terms</option>
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>

            <select
              className="form-select"
              style={{
                width: 'auto',
                minWidth: 125,
              }}
              value={filters.grade}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  grade: event.target.value,
                  page: 1,
                })
              }
            >
              <option value="">All Grades</option>

              {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'].map(
                (grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <ErrorBanner
          message={error}
          onRetry={fetchResults}
        />
      )}

      {/* RESULTS TABLE */}
      {loading ? (
        <LoadingState
          message="Loading examination results..."
          rows={6}
        />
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
                      {canEdit && (
                        <th style={{ textAlign: 'right' }}>
                          Actions
                        </th>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {results.map((result) => {
                      const percentage = result.max_score
                        ? Math.round(
                            (Number(result.score) /
                              Number(result.max_score)) *
                              100
                          )
                        : 0;

                      return (
                        <tr key={result.id}>
                          {!isStudent && (
                            <td>
                              <div style={{ fontWeight: 600 }}>
                                {result.student_name}
                              </div>

                              <div
                                style={{
                                  fontSize: '0.76rem',
                                  color: 'var(--text-muted)',
                                }}
                              >
                                {result.student_email || '—'}
                              </div>
                            </td>
                          )}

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
                            <div>{result.term}</div>

                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {result.assessment_type}
                            </div>
                          </td>

                          <td>
                            <div
                              className="mono"
                              style={{ fontWeight: 600 }}
                            >
                              {result.score}/{result.max_score} ({percentage}%)
                            </div>
                          </td>

                          <td>
                            <Badge>{result.grade}</Badge>
                          </td>

                          <td
                            style={{
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {result.remarks || '—'}
                          </td>

                          {canEdit && (
                            <td style={{ textAlign: 'right' }}>
                              <div
                                style={{
                                  display: 'inline-flex',
                                  gap: 6,
                                }}
                              >
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => openEdit(result)}
                                  title="Edit result"
                                >
                                  <Pencil size={14} />
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{
                                    color: 'var(--danger-text)',
                                  }}
                                  onClick={() =>
                                    setDeleteTarget(result)
                                  }
                                  title="Delete result"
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
                onPageChange={(page) =>
                  setFilters({
                    ...filters,
                    page,
                  })
                }
              />
            </>
          )}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? 'Update Examination Score'
            : 'Record Examination Score'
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
              form="result-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editing
                  ? 'Update Score'
                  : 'Save Score'}
            </button>
          </>
        }
      >
        <form
          id="result-form"
          onSubmit={handleSave}
          className="form-grid"
          noValidate
        >
          {!editing && (
            <>
              {/* STUDENT */}
              <div className="form-field full-span">
                <label
                  className="form-label"
                  htmlFor="res-stu"
                >
                  Student *
                </label>

                <select
                  id="res-stu"
                  className={`form-select ${
                    formErrors.studentId ? 'has-error' : ''
                  }`}
                  value={form.studentId}
                  onChange={(event) =>
                    handleStudentSelect(event.target.value)
                  }
                >
                  <option value="">Select student...</option>

                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.full_name}
                      {student.current_class_name
                        ? ` (${student.current_class_name})`
                        : ''}
                    </option>
                  ))}
                </select>

                {formErrors.studentId && (
                  <span className="field-error">
                    {formErrors.studentId}
                  </span>
                )}
              </div>

              {/* CLASS */}
              <div className="form-field">
                <label
                  className="form-label"
                  htmlFor="res-cls"
                >
                  Class *
                </label>

                <select
                  id="res-cls"
                  className={`form-select ${
                    formErrors.classId ? 'has-error' : ''
                  }`}
                  value={form.classId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      classId: event.target.value,
                      subjectId: '',
                    })
                  }
                >
                  <option value="">Select class...</option>

                  {classes.map((classItem) => (
                    <option
                      key={classItem.id}
                      value={classItem.id}
                    >
                      {classItem.name} ({classItem.section})
                    </option>
                  ))}
                </select>

                {formErrors.classId && (
                  <span className="field-error">
                    {formErrors.classId}
                  </span>
                )}
              </div>

              {/* SUBJECT */}
              <div className="form-field">
                <label
                  className="form-label"
                  htmlFor="res-sub"
                >
                  Subject *
                </label>

                <select
                  id="res-sub"
                  className={`form-select ${
                    formErrors.subjectId ? 'has-error' : ''
                  }`}
                  value={form.subjectId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      subjectId: event.target.value,
                    })
                  }
                >
                  <option value="">Select subject...</option>

                  {subjects.map((subject) => (
                    <option
                      key={subject.id}
                      value={subject.id}
                    >
                      {subject.code} — {subject.name}
                    </option>
                  ))}
                </select>

                {formErrors.subjectId && (
                  <span className="field-error">
                    {formErrors.subjectId}
                  </span>
                )}
              </div>
            </>
          )}

          {/* TERM */}
          <div className="form-field">
            <label
              className="form-label"
              htmlFor="res-term"
            >
              Term
            </label>

            <select
              id="res-term"
              className="form-select"
              value={form.term}
              onChange={(event) =>
                setForm({
                  ...form,
                  term: event.target.value,
                })
              }
            >
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
          </div>

          {/* ASSESSMENT TYPE */}
          <div className="form-field">
            <label
              className="form-label"
              htmlFor="res-type"
            >
              Assessment Type
            </label>

            <select
              id="res-type"
              className="form-select"
              value={form.assessmentType}
              onChange={(event) =>
                setForm({
                  ...form,
                  assessmentType: event.target.value,
                })
              }
            >
              <option value="Midterm Exam">Midterm Exam</option>
              <option value="Final Exam">Final Exam</option>
              <option value="Continuous Assessment">
                Continuous Assessment
              </option>
              <option value="Lab Practical">Lab Practical</option>
            </select>
          </div>

          {/* SCORE */}
          <div className="form-field">
            <label
              className="form-label"
              htmlFor="res-score"
            >
              Score *
            </label>

            <input
              id="res-score"
              type="number"
              step="0.5"
              min="0"
              className={`form-input ${
                formErrors.score ? 'has-error' : ''
              }`}
              value={form.score}
              onChange={(event) =>
                setForm({
                  ...form,
                  score: event.target.value,
                })
              }
              placeholder="e.g. 88"
            />

            {formErrors.score && (
              <span className="field-error">
                {formErrors.score}
              </span>
            )}
          </div>

          {/* MAX SCORE */}
          <div className="form-field">
            <label
              className="form-label"
              htmlFor="res-max"
            >
              Maximum Score
            </label>

            <input
              id="res-max"
              type="number"
              min="1"
              className={`form-input ${
                formErrors.maxScore ? 'has-error' : ''
              }`}
              value={form.maxScore}
              onChange={(event) =>
                setForm({
                  ...form,
                  maxScore: event.target.value,
                })
              }
            />

            {formErrors.maxScore && (
              <span className="field-error">
                {formErrors.maxScore}
              </span>
            )}
          </div>

          {/* EXAM DATE */}
          <div className="form-field">
            <label
              className="form-label"
              htmlFor="res-date"
            >
              Examination Date
            </label>

            <input
              id="res-date"
              type="date"
              className="form-input"
              value={form.examDate}
              onChange={(event) =>
                setForm({
                  ...form,
                  examDate: event.target.value,
                })
              }
            />
          </div>

          {/* REMARKS */}
          <div className="form-field">
            <label
              className="form-label"
              htmlFor="res-remarks"
            >
              Remarks
            </label>

            <input
              id="res-remarks"
              className="form-input"
              value={form.remarks}
              onChange={(event) =>
                setForm({
                  ...form,
                  remarks: event.target.value,
                })
              }
              placeholder="e.g. Excellent performance"
            />
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION */}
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
