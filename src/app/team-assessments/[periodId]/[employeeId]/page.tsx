import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { AssessmentScoringForm } from '@/components/AssessmentScoringForm';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type {
  Assessment,
  AssessmentDetail,
  AssessmentPeriod,
  Department,
  KpiIndicator,
  Profile,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function TeamAssessmentFormPage({
  params,
}: {
  params: Promise<{ periodId: string; employeeId: string }>;
}) {
  const supervisor = await requireAuth(['supervisor']);
  const openPeriod = await getOpenPeriod();
  const { periodId, employeeId } = await params;
  const numericPeriodId = Number(periodId);
  const admin = createAdminClient();

  const [
    { data: periodData },
    { data: deptData },
    { data: employeeData },
    { data: indicatorsData },
  ] = await Promise.all([
    admin
      .from('assessment_periods')
      .select('*')
      .eq('id', numericPeriodId)
      .maybeSingle(),
    admin
      .from('departments')
      .select('*')
      .eq('supervisor_id', supervisor.id)
      .maybeSingle(),
    admin.from('profiles').select('*').eq('id', employeeId).maybeSingle(),
    admin
      .from('kpi_indicators')
      .select('*')
      .order('sort_order', { ascending: true }),
  ]);

  const period = periodData as AssessmentPeriod | null;
  const department = deptData as Department | null;
  const employee = employeeData as Profile | null;

  if (!period || !employee) {
    notFound();
  }

  if (period.status !== 'open') {
    redirect(
      '/team-assessments?error=' +
        encodeURIComponent(
          'Penilaian hanya dapat dilakukan saat periode berstatus Terbuka.'
        )
    );
  }

  if (
    !department ||
    employee.department_id !== department.id ||
    employee.role !== 'karyawan'
  ) {
    redirect(
      '/team-assessments?error=' +
        encodeURIComponent(
          'Anda hanya dapat menilai karyawan pada departemen yang menjadi tanggung jawab Anda.'
        )
    );
  }

  const { data: assessmentData } = await admin
    .from('assessments')
    .select('*, details:assessment_details(*)')
    .eq('period_id', period.id)
    .eq('employee_id', employee.id)
    .maybeSingle();

  const assessment = assessmentData as
    | (Assessment & { details: AssessmentDetail[] })
    | null;

  const existingScores: Record<number, number> = {};
  if (assessment?.details) {
    for (const d of assessment.details) {
      existingScores[d.kpi_indicator_id] = d.score;
    }
  }

  const indicators = (indicatorsData ?? []) as KpiIndicator[];

  return (
    <AppShell user={supervisor} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">FORMULIR KPI · {period.name}</p>
          <h1 className="page-title">Penilaian: {employee.name}</h1>
          <p className="page-subtitle">
            {employee.nik} · {employee.job_title} · Departemen {department.name}
          </p>
        </div>
        <Link
          href={`/team-assessments?period_id=${period.id}`}
          className="btn btn-outline"
        >
          ← Kembali
        </Link>
      </div>

      <AssessmentScoringForm
        periodId={period.id}
        employeeId={employee.id}
        indicators={indicators}
        existingScores={existingScores}
        existingNotes={assessment?.notes ?? ''}
      />
    </AppShell>
  );
}
