const STATUS_MAP = {
  active: 'badge-success',
  completed: 'badge-info',
  graduated: 'badge-info',
  on_leave: 'badge-warning',
  transferred: 'badge-warning',
  suspended: 'badge-danger',
  inactive: 'badge-neutral',
  dropped: 'badge-danger',
  admin: 'badge-info',
  teacher: 'badge-success',
  student: 'badge-neutral',
  'A+': 'badge-success',
  A: 'badge-success',
  'B+': 'badge-info',
  B: 'badge-info',
  'C+': 'badge-warning',
  C: 'badge-warning',
  D: 'badge-warning',
  F: 'badge-danger',
};

export default function Badge({ children, variant }) {
  const key = String(children ?? '').trim();
  const cls = variant ? `badge-${variant}` : STATUS_MAP[key] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{key.replace('_', ' ')}</span>;
}
