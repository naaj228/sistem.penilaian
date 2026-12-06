import { createAdminClient } from '@/lib/supabase/admin';
import type {
  Assessment,
  AssessmentPeriod,
  AssessmentStatus,
  Department,
  Profile,
} from '@/lib/types';

export interface RecapRow {
  employee: Profile;
  department: Department | null;
  supervisorName: string | null;
  period: AssessmentPeriod | null;
  assessment: Assessment | null;
  status: AssessmentStatus;
  final_score: number | null;
  category: string | null;
}

export interface RecapData {
  periods: AssessmentPeriod[];
  departments: Department[];
  selectedPeriod: AssessmentPeriod | null;
  selectedDepartment: Department | null;
  periodId: number | null;
  departmentId: number | null;
  rows: RecapRow[];
  completedCount: number;
  pendingCount: number;
  avgScore: number;
}

export async function buildRecapData(
  periodIdParam?: string | null,
  departmentIdParam?: string | null
): Promise<RecapData> {
  const admin = createAdminClient();

  const [{ data: periodsData }, { data: deptsData }, { data: supervisorsData }] =
    await Promise.all([
      admin
        .from('assessment_periods')
        .select('*')
        .order('year', { ascending: false })
        .order('month', { ascending: false }),
      admin
        .from('departments')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true }),
      admin.from('profiles').select('id, name'),
    ]);

  const periods = (periodsData ?? []) as AssessmentPeriod[];
  const departments = (deptsData ?? []) as Department[];
  const profileNameMap = new Map(
    (supervisorsData ?? []).map((p) => [p.id, p.name])
  );
  const deptMap = new Map(departments.map((d) => [d.id, d]));

  let periodId: number | null = periodIdParam ? Number(periodIdParam) : null;
  if (periodIdParam === undefined && periods.length > 0) {
    periodId = periods[0].id;
  }

  const departmentId = departmentIdParam ? Number(departmentIdParam) : null;
  const selectedPeriod = periodId
    ? periods.find((p) => p.id === periodId) ?? null
    : null;
  const selectedDepartment = departmentId
    ? departments.find((d) => d.id === departmentId) ?? null
    : null;

  let empQuery = admin
    .from('profiles')
    .select('*')
    .eq('role', 'karyawan')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (departmentId) {
    empQuery = empQuery.eq('department_id', departmentId);
  }

  const { data: employeesData } = await empQuery;
  const employees = (employeesData ?? []) as Profile[];

  const assessmentsMap = new Map<string, Assessment>();
  if (selectedPeriod) {
    let assQuery = admin
      .from('assessments')
      .select('*')
      .eq('period_id', selectedPeriod.id);

    if (departmentId) {
      assQuery = assQuery.eq('department_id', departmentId);
    }

    const { data: assData } = await assQuery;
    ((assData ?? []) as Assessment[]).forEach((a) =>
      assessmentsMap.set(a.employee_id, a)
    );
  }

  const rows: RecapRow[] = employees.map((emp) => {
    const dept = emp.department_id
      ? deptMap.get(emp.department_id) ?? null
      : null;
    const assessment = assessmentsMap.get(emp.id) ?? null;
    const supervisorId = assessment?.supervisor_id ?? dept?.supervisor_id ?? null;
    const supervisorName = supervisorId
      ? profileNameMap.get(supervisorId) ?? null
      : null;

    return {
      employee: emp,
      department: dept,
      supervisorName,
      period: selectedPeriod,
      assessment,
      status: assessment?.status ?? 'pending',
      final_score:
        assessment?.final_score !== null && assessment?.final_score !== undefined
          ? Number(assessment.final_score)
          : null,
      category: assessment?.category ?? null,
    };
  });

  const completedRows = rows.filter((r) => r.status === 'completed');
  const completedCount = completedRows.length;
  const pendingCount = rows.length - completedCount;
  const avgScore =
    completedCount > 0
      ? Math.round(
          (completedRows.reduce((s, r) => s + Number(r.final_score ?? 0), 0) /
            completedCount) *
            10
        ) / 10
      : 0;

  return {
    periods,
    departments,
    selectedPeriod,
    selectedDepartment,
    periodId,
    departmentId,
    rows,
    completedCount,
    pendingCount,
    avgScore,
  };
}
