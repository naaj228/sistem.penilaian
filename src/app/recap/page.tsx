import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { RecapFilters } from '@/components/RecapFilters';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatScore } from '@/lib/constants';
import { buildRecapData } from '@/lib/recap';

export const dynamic = 'force-dynamic';

export default async function RecapPage({
  searchParams,
}: {
  searchParams: Promise<{ period_id?: string; department_id?: string }>;
}) {
  const user = await requireAuth(['admin_hrd', 'manager_hrd']);
  const openPeriod = await getOpenPeriod();
  const params = await searchParams;

  const data = await buildRecapData(params.period_id, params.department_id);

  const exportParams = new URLSearchParams();
  if (data.periodId) exportParams.set('period_id', String(data.periodId));
  if (data.departmentId)
    exportParams.set('department_id', String(data.departmentId));
  const exportQs = exportParams.toString();

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">LAPORAN KINERJA</p>
          <h1 className="page-title">Rekap Penilaian Karyawan</h1>
          <p className="page-subtitle">
            Pantau seluruh hasil penilaian berdasarkan periode dan departemen,
            serta unduh laporan PDF atau Excel.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a
            href={`/api/recap/export-pdf${exportQs ? `?${exportQs}` : ''}`}
            className="btn btn-primary"
          >
            Unduh PDF ↓
          </a>
          <a
            href={`/api/recap/export-excel${exportQs ? `?${exportQs}` : ''}`}
            className="btn btn-outline"
          >
            Unduh Excel ↓
          </a>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <RecapFilters
          periods={data.periods}
          departments={data.departments}
          periodId={data.periodId}
          departmentId={data.departmentId}
        />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="text-xs text-muted">Total Karyawan</p>
          <p className="stat-value">{data.rows.length}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Penilaian Selesai</p>
          <p className="stat-value" style={{ color: 'var(--success)' }}>
            {data.completedCount}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Belum Selesai</p>
          <p className="stat-value" style={{ color: 'var(--warning)' }}>
            {data.pendingCount}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Rata-Rata Nilai</p>
          <p className="stat-value">{data.avgScore}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg" style={{ marginBottom: '16px' }}>
          Hasil Penilaian{' '}
          {data.selectedPeriod ? `· ${data.selectedPeriod.name}` : ''}{' '}
          {data.selectedDepartment ? `· ${data.selectedDepartment.name}` : ''}
        </h2>

        {data.rows.length === 0 ? (
          <div className="empty-state">
            <p className="font-semibold">Belum Ada Data Penilaian</p>
            <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
              Data akan tampil setelah karyawan, departemen, dan periode
              penilaian dibuat.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Karyawan</th>
                  <th>NIK</th>
                  <th>Departemen</th>
                  <th>Periode</th>
                  <th>Supervisor</th>
                  <th>Status</th>
                  <th>Nilai Akhir</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((r) => (
                  <tr key={r.employee.id}>
                    <td>
                      <strong>{r.employee.name}</strong>
                    </td>
                    <td>{r.employee.nik}</td>
                    <td>{r.department?.name ?? '—'}</td>
                    <td>{r.period?.name ?? '—'}</td>
                    <td>{r.supervisorName ?? '—'}</td>
                    <td>
                      {r.status === 'completed' ? (
                        <span className="badge badge-success">
                          Sudah Dinilai
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          Belum Dinilai
                        </span>
                      )}
                    </td>
                    <td>
                      {r.final_score !== null ? (
                        <>
                          <strong>{formatScore(r.final_score)}</strong> / 100
                          <div className="text-xs text-muted">{r.category}</div>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {r.assessment && r.status === 'completed' ? (
                        <Link
                          href={`/assessments/${r.assessment.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Rincian →
                        </Link>
                      ) : (
                        <span className="text-muted text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
