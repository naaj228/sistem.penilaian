import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatScore } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Assessment, AssessmentPeriod, Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function TeamAssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ period_id?: string; status?: string; error?: string }>;
}) {
  const supervisor = await requireAuth(['supervisor']);
  const openPeriod = await getOpenPeriod();
  const params = await searchParams;
  const admin = createAdminClient();

  const [{ data: deptData }, { data: openPeriodsData }] = await Promise.all([
    admin
      .from('departments')
      .select('*')
      .eq('supervisor_id', supervisor.id)
      .maybeSingle(),
    admin
      .from('assessment_periods')
      .select('*')
      .eq('status', 'open')
      .order('year', { ascending: false })
      .order('month', { ascending: false }),
  ]);

  const department = deptData as Department | null;
  const openPeriods = (openPeriodsData ?? []) as AssessmentPeriod[];
  const requestedPeriodId = params.period_id ? Number(params.period_id) : null;
  const selectedPeriod =
    (requestedPeriodId
      ? openPeriods.find((p) => p.id === requestedPeriodId)
      : null) ??
    openPeriods[0] ??
    null;

  let employees: Profile[] = [];
  const assessmentsByEmployee = new Map<string, Assessment>();

  if (department) {
    const { data: empData } = await admin
      .from('profiles')
      .select('*')
      .eq('department_id', department.id)
      .eq('role', 'karyawan')
      .eq('is_active', true)
      .order('name', { ascending: true });
    employees = (empData ?? []) as Profile[];

    if (selectedPeriod) {
      const { data: assData } = await admin
        .from('assessments')
        .select('*')
        .eq('period_id', selectedPeriod.id)
        .eq('department_id', department.id);

      ((assData ?? []) as Assessment[]).forEach((a) =>
        assessmentsByEmployee.set(a.employee_id, a)
      );
    }
  }

  const completedCount = Array.from(assessmentsByEmployee.values()).filter(
    (a) => a.status === 'completed'
  ).length;
  const pendingCount = Math.max(0, employees.length - completedCount);

  return (
    <AppShell user={supervisor} openPeriod={openPeriod}>
      {params.status && (
        <div className="alert alert-success">{params.status}</div>
      )}
      {params.error && <div className="alert alert-danger">{params.error}</div>}

      <div className="page-head">
        <div>
          <p className="page-eyebrow">
            PENILAIAN TIM · {department?.name ?? 'DEPARTEMEN'}
          </p>
          <h1 className="page-title">Penilaian Kinerja Tim</h1>
          <p className="page-subtitle">
            Berikan atau koreksi penilaian karyawan pada departemen Anda selama
            periode berstatus Terbuka.
          </p>
        </div>
      </div>

      {!department ? (
        <div className="alert alert-warning">
          Anda belum ditetapkan sebagai Supervisor aktif pada departemen mana
          pun.
        </div>
      ) : !selectedPeriod ? (
        <div className="empty-state">
          <p className="font-semibold">
            Tidak Ada Periode Penilaian yang Terbuka
          </p>
          <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
            Penilaian hanya dapat dilakukan ketika Admin HRD telah membuka
            periode penilaian.
          </p>
        </div>
      ) : (
        <>
          <div className="banner">
            <div>
              <strong>Periode Aktif: {selectedPeriod.name}</strong>
              <p className="text-xs" style={{ marginTop: '2px' }}>
                Selesai: <strong>{completedCount}</strong> · Belum dinilai
                (Pengingat): <strong>{pendingCount}</strong>
              </p>
            </div>
            {openPeriods.length > 1 && (
              <form method="GET" action="/team-assessments" style={{ display: 'flex', gap: '8px' }}>
                <select
                  name="period_id"
                  className="form-control"
                  style={{ height: '36px', fontSize: '12px' }}
                  defaultValue={String(selectedPeriod.id)}
                >
                  {openPeriods.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-outline btn-sm">
                  Pilih
                </button>
              </form>
            )}
          </div>

          <div className="card">
            {employees.length === 0 ? (
              <div className="empty-state">
                <p className="text-sm text-muted">
                  Belum ada karyawan pada departemen {department.name}.
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama Karyawan</th>
                      <th>NIK</th>
                      <th>Jabatan</th>
                      <th>Status Penilaian</th>
                      <th>Nilai Akhir (0–100)</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => {
                      const a = assessmentsByEmployee.get(emp.id);
                      const isDone = a?.status === 'completed';
                      return (
                        <tr key={emp.id}>
                          <td>
                            <strong>{emp.name}</strong>
                          </td>
                          <td>{emp.nik}</td>
                          <td>{emp.job_title}</td>
                          <td>
                            {isDone ? (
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
                            {isDone && a ? (
                              <>
                                <strong>{formatScore(a.final_score)}</strong> /
                                100{' '}
                                <span className="text-xs text-muted">
                                  ({a.category})
                                </span>
                              </>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            <Link
                              href={`/team-assessments/${selectedPeriod.id}/${emp.id}`}
                              className={`btn ${
                                isDone ? 'btn-outline' : 'btn-primary'
                              } btn-sm`}
                            >
                              {isDone ? 'Koreksi Nilai →' : 'Mulai Penilaian →'}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}
