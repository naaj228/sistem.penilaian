import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { formatDateId, formatScore, SCORE_GUIDELINES } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Assessment, AssessmentDetail } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const openPeriod = await getOpenPeriod();
  const { id } = await params;
  const assessmentId = Number(id);
  const admin = createAdminClient();

  const { data } = await admin
    .from('assessments')
    .select(
      '*, period:assessment_periods(*), department:departments(*), employee:profiles!assessments_employee_id_fkey(id, name, nik), supervisor:profiles!assessments_supervisor_id_fkey(id, name), details:assessment_details(*, indicator:kpi_indicators(*))'
    )
    .eq('id', assessmentId)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const assessment = data as Assessment & { details: AssessmentDetail[] };

  if (user.role === 'karyawan') {
    if (
      assessment.employee_id !== user.id ||
      assessment.period?.status !== 'closed'
    ) {
      redirect(
        '/my-results?error=' +
          encodeURIComponent(
            'Anda tidak berwenang melihat rincian penilaian ini.'
          )
      );
    }
  } else if (user.role === 'supervisor') {
    const { data: supDept } = await admin
      .from('departments')
      .select('id')
      .eq('supervisor_id', user.id)
      .maybeSingle();

    if (!supDept || assessment.department_id !== supDept.id) {
      redirect(
        '/team-assessments?error=' +
          encodeURIComponent(
            'Anda hanya dapat melihat penilaian pada departemen Anda.'
          )
      );
    }
  }

  const details = [...(assessment.details ?? [])].sort(
    (a, b) => (a.indicator?.sort_order ?? 0) - (b.indicator?.sort_order ?? 0)
  );

  const backHref =
    user.role === 'karyawan'
      ? '/my-results'
      : user.role === 'supervisor'
      ? '/team-assessments'
      : '/recap';

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">
            RINCIAN HASIL PENILAIAN · {assessment.period?.name}
          </p>
          <h1 className="page-title">{assessment.employee?.name}</h1>
          <p className="page-subtitle">
            {assessment.employee?.nik} · {assessment.department?.name} ·
            Supervisor Penilai:{' '}
            <strong>{assessment.supervisor?.name}</strong>
          </p>
        </div>
        <Link href={backHref} className="btn btn-outline">
          ← Kembali
        </Link>
      </div>

      <div className="grid-sidebar-right">
        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '16px' }}>
            Rincian Nilai per Indikator KPI
          </h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Indikator KPI</th>
                  <th>Bobot</th>
                  <th>Skor (1–5)</th>
                  <th>Nilai Konversi</th>
                  <th>Nilai Tertimbang</th>
                </tr>
              </thead>
              <tbody>
                {details.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.indicator?.name}</strong>
                      <div className="text-xs text-muted">
                        {SCORE_GUIDELINES[d.score]?.category ?? ''}
                      </div>
                    </td>
                    <td>{d.indicator?.weight}%</td>
                    <td>
                      <strong>{d.score}</strong> / 5
                    </td>
                    <td>{d.converted_score}</td>
                    <td>
                      <strong>{Number(d.weighted_score).toFixed(2)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {assessment.notes && (
            <div
              style={{
                marginTop: '20px',
                padding: '14px',
                background: 'var(--bg-light)',
                borderRadius: '10px',
              }}
            >
              <p className="text-xs font-bold">CATATAN SUPERVISOR:</p>
              <p className="text-sm" style={{ marginTop: '4px' }}>
                {assessment.notes}
              </p>
            </div>
          )}
        </div>

        <div className="card-dark">
          <div>
            <p className="card-label">NILAI AKHIR (SKALA 0–100)</p>
            <p className="card-big-value">
              {formatScore(assessment.final_score)}
            </p>
            <p className="text-sm">
              Kategori: <strong>{assessment.category}</strong>
            </p>
            <p
              className="text-xs"
              style={{ color: 'var(--text-accent)', marginTop: '10px' }}
            >
              Dinilai pada: {formatDateId(assessment.assessed_at, true)}
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
