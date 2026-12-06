import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatScore, ROLE_LABELS } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Assessment, Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth(['admin_hrd', 'manager_hrd']);
  const openPeriod = await getOpenPeriod();
  const { id } = await params;
  const admin = createAdminClient();

  const { data: employeeData } = await admin
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!employeeData) {
    notFound();
  }
  const employee = employeeData as Profile;

  const [deptRes, assessmentsRes] = await Promise.all([
    employee.department_id
      ? admin
          .from('departments')
          .select('*')
          .eq('id', employee.department_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    admin
      .from('assessments')
      .select(
        '*, period:assessment_periods(*), supervisor:profiles!assessments_supervisor_id_fkey(id, name)'
      )
      .eq('employee_id', employee.id)
      .eq('status', 'completed'),
  ]);

  const dept = deptRes.data as Department | null;
  let supervisorName = '—';
  if (dept?.supervisor_id) {
    const { data: sup } = await admin
      .from('profiles')
      .select('name')
      .eq('id', dept.supervisor_id)
      .maybeSingle();
    supervisorName = sup?.name ?? '—';
  }

  const assessments = ((assessmentsRes.data ?? []) as Assessment[]).sort(
    (a, b) => {
      const av = (a.period?.year ?? 0) * 100 + (a.period?.month ?? 0);
      const bv = (b.period?.year ?? 0) * 100 + (b.period?.month ?? 0);
      return bv - av;
    }
  );

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">PROFIL &amp; RIWAYAT PENILAIAN</p>
          <h1 className="page-title">{employee.name}</h1>
          <p className="page-subtitle">
            {employee.nik} · {employee.job_title} ·{' '}
            {dept?.name ?? 'Tanpa Departemen'}
          </p>
        </div>
        <Link href="/employees" className="btn btn-outline">
          ← Kembali
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="text-xs text-muted">Surel Perusahaan</p>
          <p className="font-semibold" style={{ marginTop: '6px' }}>
            {employee.email}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Role Sistem</p>
          <p className="font-semibold" style={{ marginTop: '6px' }}>
            {ROLE_LABELS[employee.role]}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Supervisor Penilai Saat Ini</p>
          <p className="font-semibold" style={{ marginTop: '6px' }}>
            {supervisorName}
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg" style={{ marginBottom: '16px' }}>
          Riwayat Penilaian Kinerja
        </h2>
        {assessments.length === 0 ? (
          <div className="empty-state">
            <p className="text-sm text-muted">
              Belum ada riwayat penilaian untuk karyawan ini.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Periode</th>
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
                    <td>{a.supervisor?.name ?? '—'}</td>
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
        )}
      </div>
    </AppShell>
  );
}
