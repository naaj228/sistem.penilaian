import type { PeriodStatus, UserRole } from './types';

export const ROLE_LABELS: Record<UserRole, string> = {
  admin_hrd: 'Admin HRD',
  manager_hrd: 'Manager HRD',
  supervisor: 'Supervisor',
  karyawan: 'Karyawan',
};

export const PERIOD_STATUS_LABELS: Record<PeriodStatus, string> = {
  draft: 'Draft',
  open: 'Terbuka',
  closed: 'Ditutup',
};

export const MONTHS_ID: Record<number, string> = {
  1: 'Januari',
  2: 'Februari',
  3: 'Maret',
  4: 'April',
  5: 'Mei',
  6: 'Juni',
  7: 'Juli',
  8: 'Agustus',
  9: 'September',
  10: 'Oktober',
  11: 'November',
  12: 'Desember',
};

export const SCORE_GUIDELINES: Record<
  number,
  { category: string; converted: number; guideline: string }
> = {
  1: {
    category: 'Sangat kurang',
    converted: 20,
    guideline: 'Hasil pekerjaan jauh di bawah target',
  },
  2: {
    category: 'Kurang',
    converted: 40,
    guideline: 'Hasil pekerjaan masih di bawah target',
  },
  3: {
    category: 'Cukup',
    converted: 60,
    guideline: 'Memenuhi sebagian besar target',
  },
  4: {
    category: 'Baik',
    converted: 80,
    guideline: 'Memenuhi target yang ditetapkan',
  },
  5: {
    category: 'Sangat baik',
    converted: 100,
    guideline: 'Melampaui target yang ditetapkan',
  },
};

export function categoryFromFinalScore(score: number): string {
  if (score >= 85) return 'Sangat baik';
  if (score >= 75) return 'Baik';
  if (score >= 60) return 'Cukup';
  if (score >= 40) return 'Kurang';
  return 'Sangat kurang';
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return '—';
  }
  return Number(score).toFixed(1);
}

export function formatDateId(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const day = String(d.getDate()).padStart(2, '0');
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  if (!withTime) {
    return `${day} ${mon} ${yr}`;
  }
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${mon} ${yr}, ${hh}:${mm}`;
}
