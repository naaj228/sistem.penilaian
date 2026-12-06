'use client';

import { useActionState } from 'react';
import { createPeriodAction, type ActionState } from '@/app/actions/hrd';
import { MONTHS_ID } from '@/lib/constants';

const initialState: ActionState = {};

export function CreatePeriodForm() {
  const [state, formAction, pending] = useActionState(
    createPeriodAction,
    initialState
  );
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  return (
    <form action={formAction}>
      {state.error && <div className="alert alert-danger">{state.error}</div>}
      <div className="form-group">
        <label className="form-label" htmlFor="month">
          Bulan
        </label>
        <select
          id="month"
          name="month"
          className="form-control"
          defaultValue={String(currentMonth)}
          required
        >
          {Object.entries(MONTHS_ID).map(([num, label]) => (
            <option key={num} value={num}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="year">
          Tahun
        </label>
        <input
          type="number"
          id="year"
          name="year"
          className="form-control"
          defaultValue={currentYear}
          min={2024}
          max={2050}
          required
        />
      </div>
      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={pending}
      >
        {pending ? 'Membuat...' : 'Buat Periode (Draft)'}
      </button>
    </form>
  );
}
