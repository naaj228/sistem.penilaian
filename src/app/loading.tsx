export default function Loading() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div className="card" style={{ padding: '24px 32px', textAlign: 'center' }}>
        <p className="font-semibold">Memuat halaman...</p>
        <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
          Mohon tunggu sebentar.
        </p>
      </div>
    </div>
  );
}
