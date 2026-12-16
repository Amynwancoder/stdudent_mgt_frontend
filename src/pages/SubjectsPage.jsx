
import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDialog from '../components/UI/ConfirmDialog.jsx';
import EmptyState from '../components/UI/EmptyState.jsx';
import ErrorBanner from '../components/UI/ErrorBanner.jsx';
import LoadingState from '../components/UI/LoadingState.jsx';
import Modal from '../components/UI/Modal.jsx';

import ApiUrl from '../constants/ApiUrl';

const EMPTY_FORM = {
  code: '',
  name: '',
  description: '',
  credits: 3,
  maxScore: 100,
};

export default function SubjectsPage() {
  const { isAdmin, user } = useAuth();
  const toast = useToast();

  const isStudent = user?.role === 'student';

  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // FETCH SUBJECTS
  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({ search });

      if (isStudent) {
        if (!user?.id) {
          throw new Error('Student account ID not found.');
        }

        params.set('studentId', user.id);
      }

      const response = await fetch(
        `${ApiUrl.SUBJECTS}?${params.toString()}`
      );

      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Failed to load subjects.');
      }

      setSubjects(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load subjects.');
    } finally {
      setLoading(false);
    }
  }, [search, isStudent, user?.id]);

  useEffect(() => {
    const timer = setTimeout(fetchSubjects, 180);

    return () => clearTimeout(timer);
  }, [fetchSubjects]);

  // OPEN CREATE MODAL
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const openEdit = (sub) => {
    setEditing(sub);

    setForm({
      code: sub.code || '',
      name: sub.name || '',
      description: sub.description || '',
      credits: sub.credits || 3,
      maxScore: sub.max_score || 100,
    });

    setFormErrors({});
    setModalOpen(true);
  };

  // CREATE / UPDATE SUBJECT
  const handleSave = async (e) => {
    e.preventDefault();

    if (!isAdmin) return;

    const errs = {};

    if (!form.code.trim()) {
      errs.code = 'Subject code is required.';
    }

    if (!form.name.trim()) {
      errs.name = 'Subject name is required.';
    }

    if (Number(form.credits) <= 0) {
      errs.credits = 'Credits must be positive.';
    }

    if (Number(form.maxScore) <= 0) {
      errs.maxScore = 'Max score must be positive.';
    }

    setFormErrors(errs);

    if (Object.keys(errs).length > 0) return;

    setSaving(true);

    try {
      const url = editing
        ? `${ApiUrl.SUBJECTS}/${editing.id}`
        : ApiUrl.SUBJECTS;

      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          credits: Number(form.credits),
          maxScore: Number(form.maxScore),
        }),
      });

      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Unable to save subject.');
      }

      toast.success(
        editing ? 'Subject updated.' : 'Subject created.'
      );

      setModalOpen(false);
      setForm(EMPTY_FORM);
      setEditing(null);

      await fetchSubjects();
    } catch (err) {
      toast.error(err.message || 'Unable to save subject.');
    } finally {
      setSaving(false);
    }
  };

  // DELETE SUBJECT
  const handleDelete = async () => {
    if (!deleteTarget || !isAdmin) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `${ApiUrl.SUBJECTS}/${deleteTarget.id}`,
        {
          method: 'DELETE',
        }
      );

      const res = await response.json();

      if (!response.ok || res.success === false) {
        throw new Error(res.message || 'Unable to delete subject.');
      }

      toast.success('Subject deleted.');
      setDeleteTarget(null);

      await fetchSubjects();
    } catch (err) {
      toast.error(err.message || 'Unable to delete subject.');
    } finally {
      setDeleting(false);
    }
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
            {isStudent ? 'My Subjects' : 'Academic Subjects'}
          </h1>

          <p className="page-subtitle">
            {isStudent
              ? 'View the subjects assigned to your class.'
              : 'Course catalog, credit weightings, and maximum assessment scores.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            <Plus size={17} />
            Add Subject
          </button>
        )}
      </div>

      {/* SEARCH */}
      <div className="card card-padded">
        <div className="search-box">
          <Search size={16} />

          <input
            type="text"
            className="form-input"
            placeholder={
              isStudent
                ? 'Search my subjects...'
                : 'Search subjects by code or name...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ERROR */}
      <ErrorBanner
        message={error}
        onRetry={fetchSubjects}
      />

      {/* SUBJECTS TABLE */}
      {loading ? (
        <LoadingState message="Loading subjects..." rows={4} />
      ) : (
        <div className="card">
          {subjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title={
                isStudent
                  ? 'No subjects assigned yet'
                  : 'No subjects found'
              }
              description={
                isStudent
                  ? 'Your class subjects will appear here once they have been assigned.'
                  : 'Try another search or create a new subject.'
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Subject Name</th>
                    <th>Credits</th>
                    <th>Max Score</th>

                    {!isStudent && <th>Classes Using</th>}

                    {isAdmin && (
                      <th style={{ textAlign: 'right' }}>
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {subjects.map((sub) => (
                    <tr key={sub.id}>
                      <td
                        className="mono"
                        style={{ fontWeight: 600 }}
                      >
                        {sub.code}
                      </td>

                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {sub.name}
                        </div>

                        {sub.description && (
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--text-muted)',
                              marginTop: 4,
                            }}
                          >
                            {sub.description}
                          </div>
                        )}
                      </td>

                      <td className="mono">
                        {sub.credits}
                      </td>

                      <td className="mono">
                        {sub.max_score}
                      </td>

                      {!isStudent && (
                        <td className="mono">
                          {sub.classes_count || 0}
                        </td>
                      )}

                      {isAdmin && (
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
                              onClick={() => openEdit(sub)}
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{
                                color: 'var(--danger-text)',
                              }}
                              onClick={() => setDeleteTarget(sub)}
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
          )}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isAdmin && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? 'Edit Subject' : 'Create Subject'}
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
                form="subject-form"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editing
                    ? 'Update Subject'
                    : 'Create Subject'}
              </button>
            </>
          }
        >
          <form
            id="subject-form"
            onSubmit={handleSave}
            className="form-grid"
            noValidate
          >
            <div className="form-field">
              <label className="form-label" htmlFor="sub-code">
                Subject Code *
              </label>

              <input
                id="sub-code"
                className={`form-input ${formErrors.code ? 'has-error' : ''}`}
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value })
                }
                placeholder="e.g. CHM-108"
              />

              {formErrors.code && (
                <span className="field-error">
                  {formErrors.code}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-name">
                Subject Name *
              </label>

              <input
                id="sub-name"
                className={`form-input ${formErrors.name ? 'has-error' : ''}`}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Organic Chemistry"
              />

              {formErrors.name && (
                <span className="field-error">
                  {formErrors.name}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-credits">
                Credits
              </label>

              <input
                id="sub-credits"
                type="number"
                min="1"
                className="form-input"
                value={form.credits}
                onChange={(e) =>
                  setForm({ ...form, credits: e.target.value })
                }
              />

              {formErrors.credits && (
                <span className="field-error">
                  {formErrors.credits}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-max">
                Max Score
              </label>

              <input
                id="sub-max"
                type="number"
                min="1"
                className="form-input"
                value={form.maxScore}
                onChange={(e) =>
                  setForm({ ...form, maxScore: e.target.value })
                }
              />

              {formErrors.maxScore && (
                <span className="field-error">
                  {formErrors.maxScore}
                </span>
              )}
            </div>

            <div className="form-field full-span">
              <label className="form-label" htmlFor="sub-desc">
                Description
              </label>

              <textarea
                id="sub-desc"
                rows={3}
                className="form-textarea"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION */}
      {isAdmin && (
        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          loading={deleting}
          title="Delete Subject"
          message={`Delete subject ${deleteTarget?.code} (${deleteTarget?.name})? Linked class assignments and results for this subject will be removed.`}
        />
      )}
    </div>
  );
}
