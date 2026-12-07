export default function AppContentLoading() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="page-head">
        <div>
          <div
            style={{
              width: '140px',
              height: '12px',
              borderRadius: '4px',
              background: 'var(--border-subtle)',
              marginBottom: '10px',
            }}
          />
          <div
            style={{
              width: '260px',
              height: '28px',
              borderRadius: '6px',
              background: 'var(--border-subtle)',
              marginBottom: '8px',
            }}
          />
          <div
            style={{
              width: '360px',
              maxWidth: '100%',
              height: '14px',
              borderRadius: '4px',
              background: 'var(--border-subtle)',
            }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: '24px' }}>
        <div
          style={{
            width: '180px',
            height: '18px',
            borderRadius: '4px',
            background: 'var(--border-subtle)',
            marginBottom: '16px',
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              width: '100%',
              height: '40px',
              borderRadius: '6px',
              background: 'var(--border-subtle)',
            }}
          />
          <div
            style={{
              width: '100%',
              height: '40px',
              borderRadius: '6px',
              background: 'var(--border-subtle)',
            }}
          />
          <div
            style={{
              width: '85%',
              height: '40px',
              borderRadius: '6px',
              background: 'var(--border-subtle)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
