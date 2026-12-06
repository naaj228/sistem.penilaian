import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { DepartmentAvgBarChart, TrendLineChart } from '@/components/Charts';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatScore, PERIOD_STATUS_LABELS } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Assessment, AssessmentPeriod, Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const user = await requireAuth();
  const openPeriod = await getOpenPeriod();
  const params = await searchParams;
  const admin = createAdminClient();

  const alertNodes = (
    <>
      {params.status && <div className="alert alert-success">{params.status}</div>}
      {params.error && <div className="alert alert-danger">{params.error}</div>}
    </>
  );

  if (user.role === 'manager_hrd') {
    const [{ data: activeEmps }, { data: periodsData }, { data: deptsData }, { data: allCompleted }] =
      await Promise.all([
        admin
          .from('profiles')
          .select('id, department_id')
          .eq('role', 'karyawan')
          .eq('is_active', true),
        admin
          .from('assessment_periods')
          .select('*')
          .order('year', { ascending: true })
          .order('month', { ascending: true }),
        admin
          .from('departments')
          .select('id, name, code, supervisor_id, is_active')
          .eq('is_active', true)
          .order('name', { ascending: true }),
        admin
          .from('assessments')
          .select('period_id, department_id, final_score')
          .eq('status', 'completed'),
      ]);

    const periods = (periodsData ?? []) as AssessmentPeriod[];
    const depts = (deptsData ?? []) as Department[];
    const completed = (allCompleted ?? []) as {
      period_id: number;
      department_id: number;
      final_score: number | null;
    }[];
    const employees = activeEmps ?? [];

    const supIds = Array.from(
      new Set(depts.map((d) => d.supervisor_id).filter(Boolean) as string[])
    );
    const { data: supervisorsData } = supIds.length
      ? await admin.from('profiles').select('id, name').in('id', supIds)
      : { data: [] };
    const supMap = new Map((supervisorsData ?? []).map((s) => [s.id, s.name]));

    const closedLatest = [...periods]
      .reverse()
      .find((p) => p.status === 'closed') ?? null;
    const latestPeriod = openPeriod ?? closedLatest;

    const departmentStats = depts.map((dept) => {
      const relevant = latestPeriod
        ? completed.filter(
            (a) => a.period_id === latestPeriod.id && a.department_id === dept.id
          )
        : completed.filter((a) => a.department_id === dept.id);
      const validScores = relevant
        .map((a) => Number(a.final_score))
        .filter((n) => !Number.isNaN(n));
      const avg =
        validScores.length > 0
          ? Math.round(
              (validScores.reduce((acc, v) => acc + v, 0) / validScores.length) *
                10
            ) / 10
          : 0;
      const empCount = employees.filter((e) => e.department_id === dept.id).length;

      return {
        id: dept.id,
        name: dept.name,
        code: dept.code,
        supervisor: dept.supervisor_id
          ? supMap.get(dept.supervisor_id) ?? 'Belum ditetapkan'
          : 'Belum ditetapkan',
        employee_count: empCount,
        avg_score: avg,
      };
    });

    const chartLabels = periods.map((p) => p.name);
    const chartDatasets = depts.map((dept) => ({
      label: dept.name,
      data: periods.map((period) => {
        const rows = completed.filter(
          (a) => a.period_id === period.id && a.department_id === dept.id
        );
        if (rows.length === 0) return null;
        const avg =
          rows.reduce((sum, r) => sum + Number(r.final_score ?? 0), 0) /
          rows.length;
        return Math.round(avg * 10) / 10;
      }),
    }));

    const overallAvg =
      completed.length > 0
        ? Math.round(
            (completed.reduce((s, a) => s + Number(a.final_score ?? 0), 0) /
              completed.length) *
              10
          ) / 10
        : 0;

    return (
      <AppShell user={user} openPeriod={openPeriod}>
        {alertNodes}
        <div className="page-head">
          <div>
            <p className="page-eyebrow">RINGKASAN KINERJA PERUSAHAAN</p>
            <h1 className="page-title">Dashboard Manager HRD</h1>
            <p className="page-subtitle">
              Grafik rata-rata nilai kinerja setiap departemen dan tren
              perkembangan bulanan (skala 0–100).
            </p>
          </div>
          <Link href="/recap" className="btn btn-primary">
            Rekap &amp; Unduh Laporan →
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <p className="text-xs text-muted">Total Karyawan Aktif</p>
            <p className="stat-value">{employees.length}</p>
            <p className="text-xs text-muted">
              {departmentStats.length} departemen aktif
            </p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted">Periode Terbaru</p>
            <p className="stat-value" style={{ fontSize: '20px' }}>
              {latestPeriod?.name ?? 'Belum ada'}
            </p>
            <p className="text-xs text-muted">
              {latestPeriod ? PERIOD_STATUS_LABELS[latestPeriod.status] : '—'}
            </p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted">Rata-Rata Nilai Perusahaan</p>
            <p className="stat-value">{overallAvg}</p>
            <p className="text-xs text-muted">Skala 0–100</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: '20px' }}>
          <div className="card">
            <h2 className="text-lg">Rata-Rata Nilai Kinerja per Departemen</h2>
            <p className="text-xs text-muted" style={{ marginBottom: '16px' }}>
              Klik batang departemen atau nama departemen di bawah untuk melihat
              detail karyawan.
            </p>
            {departmentStats.length === 0 ? (
              <div className="empty-state">
                <p className="text-sm text-muted">Belum ada data departemen.</p>
              </div>
            ) : (
              <div style={{ height: '280px' }}>
                <DepartmentAvgBarChart items={departmentStats} />
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-lg">
              Perkembangan Rata-Rata Nilai per Departemen
            </h2>
            <p className="text-xs text-muted" style={{ marginBottom: '16px' }}>
              Tren bulanan berdasarkan data riwayat penilaian tersimpan (skala
              0–100).
            </p>
            {chartLabels.length === 0 ? (
              <div className="empty-state">
                <p className="text-sm text-muted">
                  Belum ada riwayat periode penilaian.
                </p>
              </div>
            ) : (
              <div style={{ height: '280px' }}>
                <TrendLineChart labels={chartLabels} datasets={chartDatasets} />
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '16px' }}>
            Daftar Departemen (Klik untuk Detail)
          </h2>
          {departmentStats.length === 0 ? (
            <div className="empty-state">
              <p className="text-sm text-muted">
                Belum ada departemen terdaftar.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Departemen</th>
                    <th>Kode</th>
                    <th>Supervisor Aktif</th>
                    <th>Jumlah Karyawan</th>
                    <th>Rata-Rata Nilai</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentStats.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <Link
                          href={`/departments/${d.id}`}
                          className="font-bold"
                          style={{ textDecoration: 'underline' }}
                        >
                          {d.name}
                        </Link>
                      </td>
                      <td>
                        <span className="badge">{d.code}</span>
                      </td>
                      <td>{d.supervisor}</td>
                      <td>{d.employee_count} karyawan</td>
                      <td>
                        <strong>{d.avg_score}</strong> / 100
                      </td>
                      <td>
                        <Link
                          href={`/departments/${d.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Lihat Detail →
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

  if (user.role === 'supervisor') {
    const { data: department } = await admin
      .from('departments')
      .select('*')
      .eq('supervisor_id', user.id)
      .maybeSingle();

    let teamMembers: Profile[] = [];
    const completedIds = new Set<string>();
    let avgScore = 0;

    if (department) {
      const { data: members } = await admin
        .from('profiles')
        .select('*')
        .eq('department_id', department.id)
        .eq('role', 'karyawan')
        .eq('is_active', true)
        .order('name', { ascending: true });

      teamMembers = (members ?? []) as Profile[];

      if (openPeriod) {
        const { data: completedAssessments } = await admin
          .from('assessments')
          .select('employee_id, final_score')
          .eq('period_id', openPeriod.id)
          .eq('department_id', department.id)
          .eq('status', 'completed');

        const rows = completedAssessments ?? [];
        rows.forEach((r) => completedIds.add(r.employee_id));
        if (rows.length > 0) {
          avgScore =
            Math.round(
              (rows.reduce((s, r) => s + Number(r.final_score ?? 0), 0) /
                rows.length) *
                10
            ) / 10;
        }
      }
    }

    const pendingMembers = teamMembers.filter((m) => !completedIds.has(m.id));
    const firstName = user.name.split(' ')[0];

    return (
      <AppShell user={user} openPeriod={openPeriod}>
        {alertNodes}
        <div className="page-head">
          <div>
            <p className="page-eyebrow">
              PENILAIAN TIM · {department?.name ?? 'BELUM ADA DEPARTEMEN'}
            </p>
            <h1 className="page-title">Selamat datang, {firstName}.</h1>
            <p className="page-subtitle">
              Pantau status penilaian dan selesaikan evaluasi kinerja tim
              departemen Anda.
            </p>
          </div>
          <Link href="/team-assessments" className="btn btn-primary">
            Penilaian Tim →
          </Link>
        </div>

        {!department ? (
          <div className="alert alert-warning">
            Anda belum ditetapkan sebagai Supervisor aktif pada departemen mana
            pun. Hubungi Admin HRD.
          </div>
        ) : !openPeriod ? (
          <div className="alert alert-warning">
            Saat ini belum ada periode penilaian yang berstatus{' '}
            <strong>Terbuka</strong>.
          </div>
        ) : (
          <div className="banner">
            <div>
              <strong>Periode Terbuka · {openPeriod.name}</strong>
              <p className="text-xs" style={{ marginTop: '2px' }}>
                Anda dapat menilai dan mengoreksi nilai tim selama periode
                terbuka.
              </p>
            </div>
            <Link href="/team-assessments" className="btn btn-outline btn-sm">
              Lihat Daftar Tim
            </Link>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <p className="text-xs text-muted">Anggota Tim</p>
            <p className="stat-value">{teamMembers.length}</p>
            <p className="text-xs text-muted">{department?.name ?? '—'}</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted">Sudah Dinilai</p>
            <p className="stat-value" style={{ color: 'var(--success)' }}>
              {completedIds.size}
            </p>
            <p className="text-xs text-muted">Pada periode aktif</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted">Belum Dinilai (Pengingat)</p>
            <p className="stat-value" style={{ color: 'var(--warning)' }}>
              {pendingMembers.length}
            </p>
            <p className="text-xs text-muted">Perlu segera dilengkapi</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted">Rata-Rata Tim</p>
            <p className="stat-value">{avgScore}</p>
            <p className="text-xs text-muted">Skala 0–100</p>
          </div>
        </div>

        <div className="grid-sidebar-right">
          <div className="card">
            <h2 className="text-lg" style={{ marginBottom: '14px' }}>
              Pengingat: Belum Dinilai
            </h2>
            {!openPeriod ? (
              <p className="text-sm text-muted">
                Tidak ada periode penilaian yang terbuka saat ini.
              </p>
            ) : pendingMembers.length === 0 ? (
              <div className="empty-state">
                <p className="font-semibold">Semua Anggota Tim Sudah Dinilai</p>
                <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
                  Anda tetap dapat melakukan koreksi nilai di menu Penilaian Tim
                  selama periode masih terbuka.
                </p>
              </div>
            ) : (
              pendingMembers.map((member) => (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-xs text-muted">
                      {member.nik} · {member.job_title}
                    </p>
                  </div>
                  <Link
                    href={`/team-assessments/${openPeriod.id}/${member.id}`}
                    className="btn btn-outline btn-sm"
                  >
                    Nilai →
                  </Link>
                </div>
              ))
            )}
          </div>

          <div className="card-dark">
            <div>
              <p className="card-label">PEDOMAN PENILAIAN</p>
              <p className="card-big-value" style={{ fontSize: '36px' }}>
                5 Indikator
              </p>
              <p className="text-sm">
                Berikan skor 1–5 per indikator; nilai akhir skala 0–100 dihitung
                otomatis.
              </p>
            </div>
            <Link
              href="/kpi-indicators"
              className="btn"
              style={{
                background: '#fcfaf6',
                color: '#4b342c',
                marginTop: '20px',
              }}
            >
              Lihat Bobot &amp; Pedoman →
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  if (user.role === 'karyawan') {
    const { data: rawAssessments } = await admin
      .from('assessments')
      .select(
        '*, period:assessment_periods!inner(*), supervisor:profiles!assessments_supervisor_id_fkey(id, name)'
      )
      .eq('employee_id', user.id)
      .eq('status', 'completed')
      .eq('period.status', 'closed');

    const history = ((rawAssessments ?? []) as Assessment[]).sort((a, b) => {
      const av = (a.period?.year ?? 0) * 100 + (a.period?.month ?? 0);
      const bv = (b.period?.year ?? 0) * 100 + (b.period?.month ?? 0);
      return av - bv;
    });

    const latestAssessment =
      history.length > 0 ? history[history.length - 1] : null;
    const firstName = user.name.split(' ')[0];

    return (
      <AppShell user={user} openPeriod={openPeriod}>
        {alertNodes}
        <div className="page-head">
          <div>
            <p className="page-eyebrow">KINERJA SAYA</p>
            <h1 className="page-title">Selamat datang, {firstName}.</h1>
            <p className="page-subtitle">
              Ringkasan hasil penilaian dan perkembangan kinerja Anda.
            </p>
          </div>
          <Link href="/my-results" className="btn btn-primary">
            Lihat Riwayat Lengkap →
          </Link>
        </div>

        {openPeriod && (
          <div className="banner">
            <div>
              <strong>{openPeriod.name} · Sedang Berlangsung</strong>
              <p className="text-xs" style={{ marginTop: '2px' }}>
                Hasil penilaian periode ini akan tersedia setelah periode
                ditutup oleh Admin HRD.
              </p>
            </div>
          </div>
        )}

        <div className="grid-sidebar-right">
          <div className="card">
            <h2 className="text-lg">Grafik Perkembangan Nilai (0–100)</h2>
            <p className="text-xs text-muted" style={{ marginBottom: '16px' }}>
              Berdasarkan periode penilaian yang telah ditutup.
            </p>
            {history.length === 0 ? (
              <div className="empty-state">
                <p className="font-semibold">Belum Ada Riwayat Penilaian</p>
                <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
                  Nilai akan tampil di sini setelah periode penilaian Anda
                  selesai dan ditutup.
                </p>
              </div>
            ) : (
              <div style={{ height: '250px' }}>
                <TrendLineChart
                  labels={history.map((a) => a.period?.name ?? '')}
                  datasets={[
                    {
                      label: 'Nilai Akhir',
                      data: history.map((a) =>
                        a.final_score !== null ? Number(a.final_score) : null
                      ),
                    },
                  ]}
                />
              </div>
            )}
          </div>

          <div className="card-dark">
            <div>
              <p className="card-label">HASIL TERAKHIR / DITUTUP</p>
              {latestAssessment ? (
                <>
                  <p className="card-big-value">
                    {formatScore(latestAssessment.final_score)}
                  </p>
                  <p className="text-sm">
                    {latestAssessment.period?.name} ·{' '}
                    {latestAssessment.category}
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: 'var(--text-accent)', marginTop: '6px' }}
                  >
                    Penilai: {latestAssessment.supervisor?.name ?? '—'}
                  </p>
                </>
              ) : (
                <>
                  <p className="card-big-value">—</p>
                  <p className="text-sm">Belum ada hasil tersedia</p>
                </>
              )}
            </div>
            {latestAssessment && (
              <Link
                href={`/assessments/${latestAssessment.id}`}
                className="btn"
                style={{
                  background: '#fcfaf6',
                  color: '#4b342c',
                  marginTop: '20px',
                }}
              >
                Lihat Rincian →
              </Link>
            )}
          </div>
        </div>
      </AppShell>
    );
  }

  // Default: Admin HRD Dashboard
  const [
    { data: activeEmps },
    { data: activeDepts },
    { data: activePeriodAssessments },
    { data: recentData },
  ] = await Promise.all([
    admin
      .from('profiles')
      .select('id, department_id')
      .eq('role', 'karyawan')
      .eq('is_active', true),
    admin
      .from('departments')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    openPeriod
      ? admin
          .from('assessments')
          .select('id, department_id, final_score')
          .eq('period_id', openPeriod.id)
          .eq('status', 'completed')
      : Promise.resolve({ data: [] }),
    admin
      .from('assessments')
      .select(
        '*, employee:profiles!assessments_employee_id_fkey(id, name), supervisor:profiles!assessments_supervisor_id_fkey(id, name), department:departments(id, name), period:assessment_periods(id, name)'
      )
      .eq('status', 'completed')
      .order('assessed_at', { ascending: false })
      .limit(5),
  ]);

  const employees = activeEmps ?? [];
  const departments = (activeDepts ?? []) as Department[];
  const completedRows = activePeriodAssessments ?? [];
  const totalEmployees = employees.length;
  const totalDepartments = departments.length;
  const completedCount = completedRows.length;
  const pendingCount = Math.max(0, totalEmployees - completedCount);
  const avgScore =
    completedCount > 0
      ? Math.round(
          (completedRows.reduce((s, r) => s + Number(r.final_score ?? 0), 0) /
            completedCount) *
            10
        ) / 10
      : 0;

  const deptProgress = departments.map((dept) => {
    const empCount = employees.filter((e) => e.department_id === dept.id).length;
    const doneCount = completedRows.filter(
      (a) => a.department_id === dept.id
    ).length;
    const progress = empCount > 0 ? Math.round((doneCount / empCount) * 100) : 0;
    return {
      ...dept,
      employee_count: empCount,
      completed_count: doneCount,
      progress,
    };
  });

  const recentAssessments = (recentData ?? []) as Assessment[];
  const pct =
    totalEmployees > 0 ? Math.round((completedCount / totalEmployees) * 100) : 0;
  const firstName = user.name.split(' ')[0];

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      {alertNodes}
      <div className="page-head">
        <div>
          <p className="page-eyebrow">RINGKASAN ADMIN HRD</p>
          <h1 className="page-title">Selamat datang, {firstName}.</h1>
          <p className="page-subtitle">
            Pantau progres penilaian, kelola data induk, dan atur periode
            evaluasi.
          </p>
        </div>
        <Link href="/periods" className="btn btn-primary">
          Kelola Periode →
        </Link>
      </div>

      <div className="banner">
        <div>
          {openPeriod ? (
            <>
              <strong>Terbuka · {openPeriod.name}</strong>
              <p className="text-xs" style={{ marginTop: '2px' }}>
                Supervisor dapat menginput dan mengoreksi penilaian selama
                periode terbuka.
              </p>
            </>
          ) : (
            <>
              <strong>Belum Ada Periode Terbuka</strong>
              <p className="text-xs" style={{ marginTop: '2px' }}>
                Buat dan buka periode penilaian di menu Periode Penilaian.
              </p>
            </>
          )}
        </div>
        <Link href="/employees/create" className="btn btn-outline btn-sm">
          + Tambah Karyawan
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="text-xs text-muted">Total Karyawan Aktif</p>
          <p className="stat-value">{totalEmployees}</p>
          <p className="text-xs text-muted">{totalDepartments} departemen</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Sudah Dinilai</p>
          <p className="stat-value" style={{ color: 'var(--success)' }}>
            {completedCount}
          </p>
          <p className="text-xs text-muted">Pada periode aktif</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Belum Dinilai</p>
          <p className="stat-value" style={{ color: 'var(--warning)' }}>
            {pendingCount}
          </p>
          <p className="text-xs text-muted">Menunggu supervisor</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted">Rata-Rata Nilai</p>
          <p className="stat-value">{avgScore}</p>
          <p className="text-xs text-muted">Skala 0–100</p>
        </div>
      </div>

      <div className="grid-sidebar-right">
        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '16px' }}>
            Progres Penilaian per Departemen
          </h2>
          {deptProgress.length === 0 ? (
            <p className="text-sm text-muted">
              Belum ada departemen terdaftar. Tambahkan di menu{' '}
              <Link href="/departments" style={{ textDecoration: 'underline' }}>
                Kelola Departemen
              </Link>
              .
            </p>
          ) : (
            deptProgress.map((dept) => (
              <div key={dept.id} style={{ marginBottom: '14px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    marginBottom: '6px',
                  }}
                >
                  <Link
                    href={`/departments/${dept.id}`}
                    className="font-semibold"
                  >
                    {dept.name}
                  </Link>
                  <span>
                    {dept.completed_count} / {dept.employee_count} (
                    {dept.progress}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${dept.progress}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card-dark">
          <div>
            <p className="card-label">CAKUPAN PENILAIAN</p>
            <p className="card-big-value">{pct}%</p>
            <p className="text-sm">
              {completedCount} dari {totalEmployees} karyawan selesai dinilai
            </p>
          </div>
          <Link
            href="/recap"
            className="btn"
            style={{
              background: '#fcfaf6',
              color: '#4b342c',
              marginTop: '20px',
            }}
          >
            Lihat Rekap Penilaian →
          </Link>
        </div>
      </div>

      <div className="card" style={{ marginTop: '20px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h2 className="text-lg">Penilaian Terbaru</h2>
          <Link href="/recap" className="btn btn-outline btn-sm">
            Lihat Semua
          </Link>
        </div>
        {recentAssessments.length === 0 ? (
          <div className="empty-state">
            <p className="font-semibold">Belum Ada Penilaian Tersimpan</p>
            <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
              Penilaian akan muncul setelah Supervisor menyelesaikan evaluasi
              karyawan.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Karyawan</th>
                  <th>Departemen</th>
                  <th>Periode</th>
                  <th>Supervisor</th>
                  <th>Nilai Akhir</th>
                  <th>Kategori</th>
                </tr>
              </thead>
              <tbody>
                {recentAssessments.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.employee?.name}</strong>
                    </td>
                    <td>{a.department?.name}</td>
                    <td>{a.period?.name}</td>
                    <td>{a.supervisor?.name}</td>
                    <td>
                      <strong>{formatScore(a.final_score)}</strong> / 100
                    </td>
                    <td>
                      <span className="badge">{a.category}</span>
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
