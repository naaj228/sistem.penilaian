export function GuestShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-grid">
      <section className="login-hero">
        <div>
          <p className="brand-title">MEGA JAYA</p>
          <p className="brand-subtitle">SISTEM INFORMASI SUMBER DAYA MANUSIA</p>
        </div>
        <div className="hero-content">
          <h1 className="hero-headline">
            Kinerja terukur.
            <br />
            Potensi bertumbuh.
          </h1>
          <p className="hero-desc">
            Satu ruang terpadu untuk penilaian yang objektif, transparan, dan
            selaras dengan tujuan bersama.
          </p>
        </div>
        <p className="brand-subtitle">PT MEGA JAYA &nbsp;/&nbsp; SDM &amp; KINERJA</p>
      </section>

      <section className="login-form-wrapper">
        <div className="login-card-outer">
          <div className="login-card-inner">{children}</div>
        </div>
      </section>
    </div>
  );
}
