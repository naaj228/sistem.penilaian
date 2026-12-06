'use client';

import { useActionState, useState } from 'react';
import {
  saveAssessmentAction,
  type AssessmentFormState,
} from '@/app/actions/assessments';
import { categoryFromFinalScore, SCORE_GUIDELINES } from '@/lib/constants';
import type { KpiIndicator } from '@/lib/types';

interface AssessmentScoringFormProps {
  periodId: number;
  employeeId: string;
  indicators: KpiIndicator[];
  existingScores: Record<number, number>;
  existingNotes: string;
}

const initialState: AssessmentFormState = {};

export function AssessmentScoringForm({
  periodId,
  employeeId,
  indicators,
  existingScores,
  existingNotes,
}: AssessmentScoringFormProps) {
  const boundAction = saveAssessmentAction.bind(null, periodId, employeeId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  const [scores, setScores] = useState<Record<number, number>>(() => {
    const init: Record<number, number> = {};
    for (const ind of indicators) {
      init[ind.id] = existingScores[ind.id] ?? 4;
    }
    return init;
  });

  const totalScore = indicators.reduce((sum, ind) => {
    const s = scores[ind.id] ?? 4;
    return sum + ((s * 20) * ind.weight) / 100;
  }, 0);
  const roundedScore = Math.round(totalScore * 10) / 10;
  const liveCategory = categoryFromFinalScore(roundedScore);

  return (
    <form action={formAction}>
      {state.error && <div className="alert alert-danger">{state.error}</div>}
      <div className="grid-sidebar-right">
        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '14px' }}>
            Input Skor Indikator KPI (Skala 1–5)
          </h2>

          {indicators.map((ind) => (
            <div
              key={ind.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '14px',
                padding: '16px 0',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ flex: 1, minWidth: '240px' }}>
                <p className="font-semibold">
                  {ind.name}{' '}
                  <span className="badge" style={{ marginLeft: '6px' }}>
                    Bobot {ind.weight}%
                  </span>
                </p>
                <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
                  {ind.description}
                </p>
              </div>
              <div className="score-radio-group">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div key={s}>
                    <input
                      type="radio"
                      id={`ind_${ind.id}_score_${s}`}
                      name={`score_${ind.id}`}
                      value={s}
                      className="score-radio-input"
                      checked={(scores[ind.id] ?? 4) === s}
                      onChange={() =>
                        setScores((prev) => ({ ...prev, [ind.id]: s }))
                      }
                    />
                    <label
                      htmlFor={`ind_${ind.id}_score_${s}`}
                      className="score-radio-label"
                    >
                      {s}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div
            className="form-group"
            style={{ marginTop: '20px', marginBottom: 0 }}
          >
            <label className="form-label" htmlFor="notes">
              Catatan Evaluasi Supervisor (Opsional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              className="form-control"
              defaultValue={existingNotes}
              placeholder="Tuliskan catatan kinerja atau masukan untuk karyawan..."
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card-dark">
            <div>
              <p className="card-label">NILAI AKHIR OTOMATIS (0–100)</p>
              <p className="card-big-value">{roundedScore.toFixed(1)}</p>
              <p className="text-sm">Kategori: {liveCategory}</p>
            </div>
            <button
              type="submit"
              className="btn"
              style={{
                background: '#fcfaf6',
                color: '#4b342c',
                marginTop: '22px',
                width: '100%',
              }}
              disabled={pending}
            >
              {pending ? 'Menyimpan...' : 'Simpan Penilaian ✓'}
            </button>
          </div>

          <div className="card">
            <h3 className="text-sm font-bold" style={{ marginBottom: '10px' }}>
              Pedoman Umum Penilaian (Skala 1–5)
            </h3>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '12px',
              }}
            >
              {Object.entries(SCORE_GUIDELINES).map(([s, info]) => (
                <div
                  key={s}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    paddingBottom: '6px',
                  }}
                >
                  <strong>
                    {s} — {info.category} ({info.converted})
                  </strong>
                  <div className="text-muted">{info.guideline}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
