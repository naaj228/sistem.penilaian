'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { categoryFromFinalScore } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { KpiIndicator } from '@/lib/types';

export interface AssessmentFormState {
  error?: string;
}

export async function saveAssessmentAction(
  periodId: number,
  employeeId: string,
  _prevState: AssessmentFormState,
  formData: FormData
): Promise<AssessmentFormState> {
  const supervisor = await requireAuth(['supervisor']);
  const admin = createAdminClient();

  const [{ data: period }, { data: department }, { data: employee }, { data: indicatorsData }] =
    await Promise.all([
      admin
        .from('assessment_periods')
        .select('*')
        .eq('id', periodId)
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

  if (!period || period.status !== 'open') {
    return { error: 'Periode penilaian sudah ditutup atau masih Draft.' };
  }

  if (
    !department ||
    !employee ||
    employee.department_id !== department.id ||
    employee.role !== 'karyawan'
  ) {
    return { error: 'Anda tidak berwenang menilai karyawan ini.' };
  }

  const indicators = (indicatorsData ?? []) as KpiIndicator[];
  const notes = String(formData.get('notes') ?? '').trim().slice(0, 2000) || null;

  let finalScore = 0;
  const detailRows: {
    kpi_indicator_id: number;
    score: number;
    converted_score: number;
    weighted_score: number;
  }[] = [];

  for (const ind of indicators) {
    const rawScore = Number(formData.get(`score_${ind.id}`));
    if (!Number.isInteger(rawScore) || rawScore < 1 || rawScore > 5) {
      return {
        error: `Skor untuk indikator "${ind.name}" harus berupa angka bulat 1 sampai 5.`,
      };
    }

    const converted = rawScore * 20;
    const weighted = Math.round(((converted * ind.weight) / 100) * 100) / 100;
    finalScore += weighted;

    detailRows.push({
      kpi_indicator_id: ind.id,
      score: rawScore,
      converted_score: converted,
      weighted_score: weighted,
    });
  }

  finalScore = Math.round(finalScore * 100) / 100;
  const category = categoryFromFinalScore(finalScore);

  const { data: assessment, error: upsertErr } = await admin
    .from('assessments')
    .upsert(
      {
        period_id: period.id,
        employee_id: employee.id,
        supervisor_id: supervisor.id,
        department_id: department.id,
        status: 'completed',
        final_score: finalScore,
        category,
        notes,
        assessed_at: new Date().toISOString(),
      },
      { onConflict: 'period_id,employee_id' }
    )
    .select('id')
    .single();

  if (upsertErr || !assessment) {
    return {
      error: `Gagal menyimpan penilaian: ${upsertErr?.message ?? 'Unknown error'}`,
    };
  }

  for (const row of detailRows) {
    const { error: detailErr } = await admin
      .from('assessment_details')
      .upsert(
        {
          assessment_id: assessment.id,
          kpi_indicator_id: row.kpi_indicator_id,
          score: row.score,
          converted_score: row.converted_score,
          weighted_score: row.weighted_score,
        },
        { onConflict: 'assessment_id,kpi_indicator_id' }
      );

    if (detailErr) {
      return { error: `Gagal menyimpan rincian skor: ${detailErr.message}` };
    }
  }

  revalidatePath('/team-assessments');
  revalidatePath('/dashboard');
  revalidatePath('/recap');
  redirect(
    `/team-assessments?period_id=${period.id}&status=${encodeURIComponent(
      `Penilaian kinerja untuk ${employee.name} berhasil disimpan.`
    )}`
  );
}
