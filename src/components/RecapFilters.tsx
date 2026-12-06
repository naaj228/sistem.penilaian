'use client';

import { useRouter } from 'next/navigation';
import { PERIOD_STATUS_LABELS } from '@/lib/constants';
import type { AssessmentPeriod, Department } from '@/lib/types';

interface RecapFiltersProps {
  periods: AssessmentPeriod[];
  departments: Department[];
  periodId: number | null;
  departmentId: number | null;
}

export function RecapFilters({
  periods,
  departments,
  periodId,
  departmentId,
}: RecapFiltersProps) {
  const router = useRouter();

  function updateFilter(nextPeriodId: string, nextDepartmentId: string) {
    const qs = new URLSearchParams();
    if (nextPeriodId) qs.set('period_id', nextPeriodId);
    if (nextDepartmentId) qs.set('department_id', nextDepartmentId);
    const query = qs.toString();
    router.push(query ? `/recap?${query}` : '/recap');
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'end',
      }}
    >
      <div style={{ minWidth: '220px', flex: 1 }}>
        <label className="form-label" htmlFor="period_id">
          Periode Penilaian
        </label>
        <select
          id="period_id"
          name="period_id"
          className="form-control"
          value={periodId ? String(periodId) : ''}
          onChange={(e) =>
            updateFilter(e.target.value, departmentId ? String(departmentId) : '')
          }
        >
          {periods.length === 0 ? (
            <option value="">Belum ada periode</option>
          ) : (
            periods.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name} ({PERIOD_STATUS_LABELS[p.status]})
              </option>
            ))
          )}
        </select>
      </div>
      <div style={{ minWidth: '220px', flex: 1 }}>
        <label className="form-label" htmlFor="department_id">
          Departemen
        </label>
        <select
          id="department_id"
          name="department_id"
          className="form-control"
          value={departmentId ? String(departmentId) : ''}
          onChange={(e) =>
            updateFilter(periodId ? String(periodId) : '', e.target.value)
          }
        >
          <option value="">Semua Departemen</option>
          {departments.map((d) => (
            <option key={d.id} value={String(d.id)}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
