export default function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  const toneStyles = {
    primary: { bg: 'var(--primary-50)', color: 'var(--primary-500)' },
    success: { bg: 'var(--success-bg)', color: 'var(--success-text)' },
    warning: { bg: 'var(--warning-bg)', color: 'var(--warning-text)' },
    info: { bg: 'var(--info-bg)', color: 'var(--info-text)' },
  };
  const palette = toneStyles[tone] || toneStyles.primary;

  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      {Icon && (
        <div className="stat-icon" style={{ background: palette.bg, color: palette.color }}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
