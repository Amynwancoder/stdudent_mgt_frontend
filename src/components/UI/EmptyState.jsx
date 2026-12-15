import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title = 'No records found', description, action }) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          background: 'var(--bg-surface-muted)',
          color: 'var(--text-muted)',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Icon size={24} />
      </div>
      <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{title}</h4>
      {description && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', maxWidth: 420 }}>{description}</p>
      )}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}
