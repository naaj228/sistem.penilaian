import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { TrendLineChart } from '@/components/Charts';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatScore } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Assessment, AssessmentPeriod, Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth(['admin_hrd', 'manager_hrd']);
  const openPeriod = await getOpenPeriod();
  const { id } = await params;
  const deptId = Number(id);
  const admin = createAdminClient();

  const { data: deptData } = await admin
    .from('departments')
    .select('*')
    .eq('id', deptId)
    .maybeSingle();

  if (!deptData) {
    notFound();
  }
  const department = deptData as Department;

  const [supRes, empRes, periodsRes, assessmentsRes] = await Promise.all([
    department.supervisor_id
      ? admin
          .from('profiles')
          .select('id, name')
          .eq('id', department.supervisor_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    admin
      .from('profiles')
      .select('*')
      .eq('department_id', department.id)
      .eq('role', 'karyawan')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    admin
      .from('assessment_periods')
      .select('*')
      .order('year', { ascending: true })
      .order('month', { ascending: true }),
    admin
      .from('assessments')
      .select('*')
      .eq('department_id', department.id)
      .eq('status', 'completed'),
  ]);

  const supervisor = supRes.data as { id: string; name: string } | null;
  const employees = (empRes.data ?? []) as Profile[];
  const periods = (periodsRes.data ?? []) as AssessmentPeriod[];
  const completedAssessments = (assessmentsRes.data ?? []) as Assessment[];
  const periodMap = new Map(periods.map((p) => [p.id, p]));

  const avgDepartmentScore =
    completedAssessments.length > 0
      ? Math.round(
          (completedAssessments.reduce(
            (s, a) => s + Number(a.final_score ?? 0),
            0
          ) /
            completedAssessments.length) *
            10
        ) / 10
      : 0;

  const employeeRows = employees.map((emp) => {
    const empAssessments = completedAssessments
      .filter((a) => a.employee_id === emp.id)
      .map((a) => ({ ...a, period: periodMap.get(a.period_id) ?? null }))
      .sort((a, b) => {
        const av = (a.period?.year ?? 0) * 100 + (a.period?.month ?? 0);
        const bv = (b.period?.year ?? 0) * 100 + (b.period?.month ?? 0);
        return av - bv;
      });
    return {
      employee: emp,
      latest:
        empAssessments.length > 0
          ? empAssessments[empAssessments.length - 1]
          : null,
      byPeriod: new Map(empAssessments.map((a) => [a.period_id, a])),
    };
  });

  const chartLabels = periods.map((p) => p.name);
  const chartDatasets = employeeRows.map(({ employee, byPeriod }) => ({
    label: employee.name,
    data: periods.map((p) => {
      const a = byPeriod.get(p.id);
      return a && a.final_score !== null
        ? Math.round(Number(a.final_score) * 10) / 10
        : null;
    }),
  }));

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">DETAIL DEPARTEMEN · {department.code}</p>
          <h1 className="page-title">{department.name}</h1>
          <p className="page-subtitle">
            Supervisor Aktif:{' '}
            <strong>{supervisor?.name ?? 'Belum ditetapkan'}</strong>
          </p>
        </div>
        <Link href="/dashboard" className="btn btn-outline">
          ← Kembali ke Dashboard
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="text-xs text-muted">Jumlah Karyawan</p>
          <p className="stat-value">{employees.length}</p>
          <p className="text-xs text-muted">Karyawan aktif</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Rata-Rata Nilai Departemen</p>
          <p className="stat-value">{avgDepartmentScore}</p>
          <p className="text-xs text-muted">Skala 0–100</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Supervisor Penilai</p>
          <p className="stat-value" style={{ fontSize: '20px' }}>
            {supervisor?.name ?? '—'}
          </p>
          <p className="text-xs text-muted">Penanggung jawab departemen</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <h2 className="text-lg">
          Grafik Perkembangan Nilai Karyawan per Periode Bulanan
        </h2>
        <p className="text-xs text-muted" style={{ marginBottom: '16px' }}>
          Skala nilai 0–100 berdasarkan riwayat penilaian tersimpan.
        </p>
        {chartLabels.length === 0 || employees.length === 0 ? (
          <div className="empty-state">
            <p className="text-sm text-muted">
              Belum ada data riwayat penilaian untuk ditampilkan pada grafik.
            </p>
          </div>
        ) : (
          <div style={{ height: '300px' }}>
            <TrendLineChart labels={chartLabels} datasets={chartDatasets} />
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-lg" style={{ marginBottom: '16px' }}>
          Daftar Karyawan (Klik Nama untuk Detail Hasil Penilaian)
        </h2>
        {employees.length === 0 ? (
          <div className="empty-state">
            <p className="text-sm text-muted">
              Belum ada karyawan pada departemen ini.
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
                  <th>Nilai Terakhir</th>
                  <th>Kategori</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {employeeRows.map(({ employee, latest }) => (
                  <tr key={employee.id}>
                    <td>
                      <Link
                        href={`/employees/${employee.id}`}
                        className="font-bold"
                        style={{ textDecoration: 'underline' }}
                      >
                        {employee.name}
                      </Link>
                    </td>
                    <td>{employee.nik}</td>
                    <td>{employee.job_title}</td>
                    <td>
                      {latest ? (
                        <>
                          <strong>{formatScore(latest.final_score)}</strong> /
                          100{' '}
                          <span className="text-xs text-muted">
                            ({latest.period?.name})
                          </span>
                        </>
                      ) : (
                        <span className="text-muted">Belum ada nilai</span>
                      )}
                    </td>
                    <td>
                      {latest ? (
                        <span className="badge">{latest.category}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {latest ? (
                        <Link
                          href={`/assessments/${latest.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Lihat Hasil →
                        </Link>
                      ) : (
                        <Link
                          href={`/employees/${employee.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Profil →
                        </Link>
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
