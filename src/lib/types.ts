export type UserRole = 'admin_hrd' | 'manager_hrd' | 'supervisor' | 'karyawan';

export type PeriodStatus = 'draft' | 'open' | 'closed';

export type AssessmentStatus = 'pending' | 'completed';

export interface Department {
  id: number;
  name: string;
  code: string;
  supervisor_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  supervisor?: Profile | null;
}

export interface Profile {
  id: string;
  name: string;
  nik: string;
  email: string;
  must_change_password: boolean;
  role: UserRole;
  job_title: string;
  department_id: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  department?: Department | null;
}

export interface KpiIndicator {
  id: number;
  name: string;
  description: string;
  weight: number;
  sort_order: number;
}

export interface AssessmentPeriod {
  id: number;
  name: string;
  month: number;
  year: number;
  status: PeriodStatus;
  opened_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AssessmentDetail {
  id: number;
  assessment_id: number;
  kpi_indicator_id: number;
  score: number;
  converted_score: number;
  weighted_score: number;
  indicator?: KpiIndicator | null;
}

export interface Assessment {
  id: number;
  period_id: number;
  employee_id: string;
  supervisor_id: string;
  department_id: number;
  status: AssessmentStatus;
  final_score: number | null;
  category: string | null;
  notes: string | null;
  assessed_at: string | null;
  created_at: string;
  updated_at: string;
  period?: AssessmentPeriod | null;
  employee?: Profile | null;
  supervisor?: Profile | null;
  department?: Department | null;
  details?: AssessmentDetail[];
}
