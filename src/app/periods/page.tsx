import { AppShell } from '@/components/AppShell';
import { ConfirmSubmitButton } from '@/components/ConfirmSubmitButton';
import { CreatePeriodForm } from '@/components/CreatePeriodForm';
import { closePeriodAction, openPeriodAction } from '@/app/actions/hrd';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatDateId } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { AssessmentPeriod } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function PeriodsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const user = await requireAuth(['admin_hrd']);
  const openPeriod = await getOpenPeriod();
  const params = await searchParams;
  const admin = createAdminClient();

  const [{ data: periodsData }, { data: activeEmps }, { data: completedData }] =
    await Promise.all([
      admin
        .from('assessment_periods')
        .select('*')
        .order('year', { ascending: false })
        .order('month', { ascending: false }),
      admin
        .from('profiles')
        .select('id')
        .eq('role', 'karyawan')
        .eq('is_active', true),
      admin
        .from('assessments')
        .select('period_id')
        .eq('status', 'completed'),
    ]);

  const periods = (periodsData ?? []) as AssessmentPeriod[];
  const totalActiveEmployees = (activeEmps ?? []).length;
  const completedRows = completedData ?? [];

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      {params.status && (
        <div className="alert alert-success">{params.status}</div>
      )}
      {params.error && <div className="alert alert-danger">{params.error}</div>}

      <div className="page-head">
        <div>
          <p className="page-eyebrow">KONFIGURASI PENILAIAN</p>
          <h1 className="page-title">Manajemen Periode Penilaian</h1>
          <p className="page-subtitle">
            Buat periode bulanan, buka periode untuk penilaian Supervisor, tutup
            periode setelah seluruh karyawan selesai dinilai, atau buka kembali
            jika diperlukan koreksi.
          </p>
        </div>
      </div>

      <div className="grid-sidebar-right">
        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '16px' }}>
            Daftar Periode Bulanan
          </h2>
          {periods.length === 0 ? (
            <div className="empty-state">
              <p className="font-semibold">Belum Ada Periode Penilaian</p>
              <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
                Buat periode penilaian baru melalui formulir di samping.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Periode</th>
                    <th>Status</th>
                    <th>Progres Penilaian</th>
                    <th>Dibuka / Ditutup</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {periods.map((period) => {
                    const completedCount = completedRows.filter(
                      (c) => c.period_id === period.id
                    ).length;

                    return (
                      <tr key={period.id}>
                        <td>
                          <strong>{period.name}</strong>
                        </td>
                        <td>
                          {period.status === 'open' ? (
                            <span className="badge badge-success">Terbuka</span>
                          ) : period.status === 'closed' ? (
                            <span className="badge">Ditutup</span>
                          ) : (
                            <span className="badge badge-warning">Draft</span>
                          )}
                        </td>
                        <td>
                          {completedCount} / {totalActiveEmployees} karyawan
                        </td>
                        <td className="text-xs text-muted">
                          {period.opened_at && (
                            <>
                              Dibuka: {formatDateId(period.opened_at)}
                              <br />
                            </>
                          )}
                          {period.closed_at && (
                            <>Ditutup: {formatDateId(period.closed_at)}</>
                          )}
                        </td>
                        <td>
                          <div
                            style={{
                              display: 'flex',
                              gap: '6px',
                              flexWrap: 'wrap',
                            }}
                          >
                            {period.status === 'draft' && (
                              <form action={openPeriodAction}>
                                <input
                                  type="hidden"
                                  name="period_id"
                                  value={period.id}
                                />
                                <button
                                  type="submit"
                                  className="btn btn-primary btn-sm"
                                >
                                  Buka Periode →
                                </button>
                              </form>
                            )}
                            {period.status === 'open' && (
                              <form action={closePeriodAction}>
                                <input
                                  type="hidden"
                                  name="period_id"
                                  value={period.id}
                                />
                                <ConfirmSubmitButton
                                  message={`Tutup periode ${period.name}? Pastikan seluruh karyawan sudah dinilai.`}
                                  className="btn btn-outline btn-sm"
                                >
                                  Tutup Periode
                                </ConfirmSubmitButton>
                              </form>
                            )}
                            {period.status === 'closed' && (
                              <form action={openPeriodAction}>
                                <input
                                  type="hidden"
                                  name="period_id"
                                  value={period.id}
                                />
                                <ConfirmSubmitButton
                                  message={`Buka kembali periode ${period.name} untuk koreksi Supervisor?`}
                                  className="btn btn-outline btn-sm"
                                >
                                  Buka Kembali
                                </ConfirmSubmitButton>
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '14px' }}>
            + Buat Periode Baru
          </h2>
          <CreatePeriodForm />
        </div>
      </div>
    </AppShell>
  );
}
