import { AppShell } from '@/components/AppShell';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { SCORE_GUIDELINES } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { KpiIndicator } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function KpiIndicatorsPage() {
  const user = await requireAuth();
  const openPeriod = await getOpenPeriod();
  const admin = createAdminClient();

  const { data } = await admin
    .from('kpi_indicators')
    .select('*')
    .order('sort_order', { ascending: true });

  const indicators = (data ?? []) as KpiIndicator[];
  const totalWeight = indicators.reduce((sum, i) => sum + i.weight, 0);

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">KONFIGURASI PENILAIAN (HANYA LIHAT)</p>
          <h1 className="page-title">Indikator KPI &amp; Bobot</h1>
          <p className="page-subtitle">
            Lima indikator dan bobot penilaian bersifat tetap sebagai acuan
            evaluasi kinerja karyawan.
          </p>
        </div>
      </div>

      <div className="grid-sidebar-right" style={{ marginBottom: '20px' }}>
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}
          >
            <h2 className="text-lg">Daftar Indikator Penilaian</h2>
            <span className="badge">5 Indikator Tetap</span>
          </div>

          {indicators.map((ind, index) => (
            <div
              key={ind.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 0',
                borderBottom: '1px solid var(--border-subtle)',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <span className="badge">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="font-semibold">{ind.name}</p>
                  <p className="text-xs text-muted">{ind.description}</p>
                </div>
              </div>
              <span
                className="text-lg font-bold"
                style={{ whiteSpace: 'nowrap' }}
              >
                {ind.weight}%
              </span>
            </div>
          ))}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '16px',
              fontWeight: 700,
            }}
          >
            <span>Total Bobot</span>
            <span className="text-2xl">{totalWeight}%</span>
          </div>
        </div>

        <div className="card-dark">
          <div>
            <p className="card-label">RUMUS NILAI AKHIR</p>
            <p className="card-big-value">{totalWeight}%</p>
            <p className="text-sm">
              Nilai Akhir = Σ (Nilai Konversi × Bobot) / 100
            </p>
            <p
              className="text-xs"
              style={{ color: 'var(--text-accent)', marginTop: '10px' }}
            >
              Skala skor 1–5 dikonversi menjadi 20–100 sehingga hasil akhir
              berada pada rentang 0–100.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg" style={{ marginBottom: '14px' }}>
          Pedoman Umum &amp; Konversi Skor KPI
        </h2>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Skor</th>
                <th>Kategori</th>
                <th>Nilai Konversi</th>
                <th>Pedoman Umum</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(SCORE_GUIDELINES).map(([score, info]) => (
                <tr key={score}>
                  <td>
                    <strong>{score}</strong>
                  </td>
                  <td>
                    <span className="badge">{info.category}</span>
                  </td>
                  <td>
                    <strong>{info.converted}</strong>
                  </td>
                  <td>{info.guideline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
