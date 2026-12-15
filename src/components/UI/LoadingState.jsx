export default function LoadingState({ message = 'Loading records...', rows = 4 }) {
  return (
    <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            border: '2px solid var(--border-strong)',
            borderTopColor: 'var(--primary-500)',
            display: 'inline-block',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span>{message}</span>
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 34, width: `${100 - i * 6}%` }} />
      ))}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
