import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { TrendLineChart } from '@/components/Charts';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatScore } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Assessment } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function MyResultsPage() {
  const employee = await requireAuth(['karyawan']);
  const openPeriod = await getOpenPeriod();
  const admin = createAdminClient();

  const { data } = await admin
    .from('assessments')
    .select(
      '*, period:assessment_periods!inner(*), supervisor:profiles!assessments_supervisor_id_fkey(id, name), department:departments(id, name)'
    )
    .eq('employee_id', employee.id)
    .eq('status', 'completed')
    .eq('period.status', 'closed');

  const assessments = ((data ?? []) as Assessment[]).sort((a, b) => {
    const av = (a.period?.year ?? 0) * 100 + (a.period?.month ?? 0);
    const bv = (b.period?.year ?? 0) * 100 + (b.period?.month ?? 0);
    return bv - av;
  });

  const latest = assessments[0] ?? null;
  const chronological = [...assessments].reverse();

  return (
    <AppShell user={employee} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">KINERJA SAYA</p>
          <h1 className="page-title">Hasil &amp; Riwayat Penilaian</h1>
          <p className="page-subtitle">
            Daftar nilai akhir (skala 0–100) serta rincian indikator KPI pada
            periode yang telah ditutup.
          </p>
        </div>
      </div>

      {assessments.length === 0 ? (
        <div className="empty-state">
          <p className="font-semibold">
            Belum Ada Hasil Penilaian yang Diterbitkan
          </p>
          <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
            Hasil penilaian akan muncul setelah Supervisor menilai dan Admin HRD
            menutup periode penilaian.
          </p>
        </div>
      ) : (
        <>
          <div className="grid-sidebar-right" style={{ marginBottom: '20px' }}>
            <div className="card">
              <h2 className="text-lg">Grafik Perkembangan Nilai (0–100)</h2>
              <div style={{ height: '240px', marginTop: '14px' }}>
                <TrendLineChart
                  labels={chronological.map((a) => a.period?.name ?? '')}
                  datasets={[
                    {
                      label: 'Nilai Akhir (0-100)',
                      data: chronological.map((a) =>
                        a.final_score !== null ? Number(a.final_score) : null
                      ),
                    },
                  ]}
                />
              </div>
            </div>

            <div className="card-dark">
              <div>
                <p className="card-label">PENILAIAN TERAKHIR</p>
                <p className="card-big-value">
                  {formatScore(latest?.final_score)}
                </p>
                <p className="text-sm">
                  {latest?.period?.name} · {latest?.category}
                </p>
                <p
                  className="text-xs"
                  style={{ color: 'var(--text-accent)', marginTop: '6px' }}
                >
                  Supervisor: {latest?.supervisor?.name ?? '—'}
                </p>
              </div>
              {latest && (
                <Link
                  href={`/assessments/${latest.id}`}
                  className="btn"
                  style={{
                    background: '#fcfaf6',
                    color: '#4b342c',
                    marginTop: '20px',
                  }}
                >
                  Lihat Rincian Indikator →
                </Link>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg" style={{ marginBottom: '16px' }}>
              Riwayat Penilaian Periode Sebelumnya
            </h2>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Periode</th>
                    <th>Departemen</th>
                    <th>Supervisor Penilai</th>
                    <th>Nilai Akhir (0–100)</th>
                    <th>Kategori</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.period?.name}</strong>
                      </td>
                      <td>{a.department?.name}</td>
                      <td>{a.supervisor?.name}</td>
                      <td>
                        <strong>{formatScore(a.final_score)}</strong> / 100
                      </td>
                      <td>
                        <span className="badge">{a.category}</span>
                      </td>
                      <td>
                        <Link
                          href={`/assessments/${a.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Lihat Rincian →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
