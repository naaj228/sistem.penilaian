'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { MONTHS_ID } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { UserRole } from '@/lib/types';

export interface ActionState {
  error?: string;
  status?: string;
  tempAccount?: {
    name: string;
    email: string;
    password: string;
  };
}

export async function createEmployeeAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAuth(['admin_hrd']);

  const name = String(formData.get('name') ?? '').trim();
  const nik = String(formData.get('nik') ?? '').trim().toUpperCase();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const jobTitle = String(formData.get('job_title') ?? '').trim();
  const role = String(formData.get('role') ?? 'karyawan') as UserRole;
  const rawDeptId = String(formData.get('department_id') ?? '').trim();
  const departmentId = rawDeptId ? Number(rawDeptId) : null;

  if (!name || !nik || !email || !jobTitle) {
    return { error: 'Semua kolom wajib diisi.' };
  }

  if (!['admin_hrd', 'manager_hrd', 'supervisor', 'karyawan'].includes(role)) {
    return { error: 'Role pengguna tidak valid.' };
  }

  const admin = createAdminClient();

  if (role === 'karyawan') {
    if (!departmentId) {
      return { error: 'Departemen wajib dipilih untuk role Karyawan.' };
    }
    const { data: dept } = await admin
      .from('departments')
      .select('id, supervisor_id')
      .eq('id', departmentId)
      .maybeSingle();

    if (!dept || !dept.supervisor_id) {
      return {
        error:
          'Departemen tersebut belum memiliki Supervisor aktif. Tetapkan Supervisor di menu Kelola Departemen terlebih dahulu.',
      };
    }
  }

  const { data: dupNik } = await admin
    .from('profiles')
    .select('id')
    .eq('nik', nik)
    .maybeSingle();
  if (dupNik) {
    return { error: `NIK ${nik} sudah terdaftar.` };
  }

  const { data: dupEmail } = await admin
    .from('profiles')
    .select('id')
    .eq('email', email)
    .maybeSingle();
  if (dupEmail) {
    return { error: `Surel ${email} sudah terdaftar.` };
  }

  const tempPassword = 'password123';
  const { data: authData, error: authErr } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { name },
  });

  if (authErr || !authData.user) {
    return { error: `Gagal membuat akun Auth: ${authErr?.message ?? 'Unknown error'}` };
  }

  const { error: profileErr } = await admin.from('profiles').insert({
    id: authData.user.id,
    name,
    nik,
    email,
    must_change_password: true,
    role,
    job_title: jobTitle,
    department_id: departmentId,
    is_active: true,
  });

  if (profileErr) {
    await admin.auth.admin.deleteUser(authData.user.id);
    return { error: `Gagal menyimpan profil: ${profileErr.message}` };
  }

  revalidatePath('/employees');
  revalidatePath('/dashboard');

  return {
    status: `Akun ${name} (${email}) berhasil dibuat.`,
    tempAccount: {
      name,
      email,
      password: tempPassword,
    },
  };
}

export async function updateEmployeeAction(
  employeeId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAuth(['admin_hrd']);

  const name = String(formData.get('name') ?? '').trim();
  const nik = String(formData.get('nik') ?? '').trim().toUpperCase();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const jobTitle = String(formData.get('job_title') ?? '').trim();
  const role = String(formData.get('role') ?? 'karyawan') as UserRole;
  const rawDeptId = String(formData.get('department_id') ?? '').trim();
  const departmentId = rawDeptId ? Number(rawDeptId) : null;
  const isActive = formData.get('is_active') === '1';

  if (!name || !nik || !email || !jobTitle) {
    return { error: 'Semua kolom wajib diisi.' };
  }

  const admin = createAdminClient();

  if (role === 'karyawan') {
    if (!departmentId) {
      return { error: 'Departemen wajib dipilih untuk role Karyawan.' };
    }
    const { data: dept } = await admin
      .from('departments')
      .select('id, supervisor_id')
      .eq('id', departmentId)
      .maybeSingle();

    if (!dept || !dept.supervisor_id) {
      return {
        error: 'Departemen tersebut belum memiliki Supervisor aktif.',
      };
    }
  }

  const { data: dupNik } = await admin
    .from('profiles')
    .select('id')
    .eq('nik', nik)
    .neq('id', employeeId)
    .maybeSingle();
  if (dupNik) {
    return { error: `NIK ${nik} sudah digunakan oleh karyawan lain.` };
  }

  const { data: dupEmail } = await admin
    .from('profiles')
    .select('id')
    .eq('email', email)
    .neq('id', employeeId)
    .maybeSingle();
  if (dupEmail) {
    return { error: `Surel ${email} sudah digunakan oleh karyawan lain.` };
  }

  const { error: authErr } = await admin.auth.admin.updateUserById(employeeId, {
    email,
    email_confirm: true,
    ban_duration: isActive ? 'none' : '876000h',
  });

  if (authErr) {
    return { error: `Gagal memperbarui akun Auth: ${authErr.message}` };
  }

  const { error: updateErr } = await admin
    .from('profiles')
    .update({
      name,
      nik,
      email,
      job_title: jobTitle,
      role,
      department_id: departmentId,
      is_active: isActive,
    })
    .eq('id', employeeId);

  if (updateErr) {
    return { error: `Gagal memperbarui profil: ${updateErr.message}` };
  }

  revalidatePath('/employees');
  revalidatePath(`/employees/${employeeId}`);
  redirect(`/employees?status=${encodeURIComponent(`Data ${name} berhasil diperbarui.`)}`);
}

export async function deleteEmployeeAction(formData: FormData) {
  const currentUser = await requireAuth(['admin_hrd']);
  const employeeId = String(formData.get('employee_id') ?? '');

  if (!employeeId) return;
  if (currentUser.id === employeeId) {
    redirect('/employees?error=' + encodeURIComponent('Anda tidak dapat menghapus akun Anda sendiri.'));
  }

  const admin = createAdminClient();
  const { data: emp } = await admin
    .from('profiles')
    .select('name')
    .eq('id', employeeId)
    .maybeSingle();

  await admin
    .from('departments')
    .update({ supervisor_id: null })
    .eq('supervisor_id', employeeId);

  const { error } = await admin.auth.admin.deleteUser(employeeId);
  if (error) {
    redirect('/employees?error=' + encodeURIComponent(`Gagal menghapus data: ${error.message}`));
  }

  revalidatePath('/employees');
  revalidatePath('/departments');
  revalidatePath('/dashboard');
  redirect(
    `/employees?status=${encodeURIComponent(
      `Data karyawan ${emp?.name ?? ''} berhasil dihapus.`
    )}`
  );
}

export async function createDepartmentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAuth(['admin_hrd']);

  const name = String(formData.get('name') ?? '').trim();
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  const supervisorId = String(formData.get('supervisor_id') ?? '').trim();

  if (!name || !code || !supervisorId) {
    return { error: 'Nama, kode, dan Supervisor aktif wajib diisi.' };
  }

  const admin = createAdminClient();
  const { data: supervisor } = await admin
    .from('profiles')
    .select('id, role')
    .eq('id', supervisorId)
    .maybeSingle();

  if (!supervisor || supervisor.role !== 'supervisor') {
    return { error: 'Pengguna yang dipilih harus memiliki role Supervisor.' };
  }

  // Pastikan 1 supervisor hanya memegang 1 departemen aktif
  await admin
    .from('departments')
    .update({ supervisor_id: null })
    .eq('supervisor_id', supervisor.id);

  const { data: dept, error } = await admin
    .from('departments')
    .insert({
      name,
      code,
      supervisor_id: supervisor.id,
      is_active: true,
    })
    .select('id, name')
    .single();

  if (error || !dept) {
    return { error: `Gagal menambah departemen: ${error?.message ?? 'Data sudah ada'}` };
  }

  await admin
    .from('profiles')
    .update({ department_id: dept.id })
    .eq('id', supervisor.id);

  revalidatePath('/departments');
  revalidatePath('/dashboard');
  redirect(
    `/departments?status=${encodeURIComponent(
      `Departemen ${dept.name} berhasil ditambahkan.`
    )}`
  );
}

export async function updateDepartmentSupervisorAction(formData: FormData) {
  await requireAuth(['admin_hrd']);

  const departmentId = Number(formData.get('department_id'));
  const name = String(formData.get('name') ?? '').trim();
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  const supervisorId = String(formData.get('supervisor_id') ?? '').trim();

  if (!departmentId || !supervisorId) {
    redirect('/departments?error=' + encodeURIComponent('Supervisor wajib dipilih.'));
  }

  const admin = createAdminClient();
  const { data: supervisor } = await admin
    .from('profiles')
    .select('id, role')
    .eq('id', supervisorId)
    .maybeSingle();

  if (!supervisor || supervisor.role !== 'supervisor') {
    redirect(
      '/departments?error=' +
        encodeURIComponent('Pengguna yang dipilih harus memiliki role Supervisor.')
    );
  }

  await admin
    .from('departments')
    .update({ supervisor_id: null })
    .eq('supervisor_id', supervisor.id)
    .neq('id', departmentId);

  const { error } = await admin
    .from('departments')
    .update({
      name,
      code,
      supervisor_id: supervisor.id,
    })
    .eq('id', departmentId);

  if (error) {
    redirect('/departments?error=' + encodeURIComponent(error.message));
  }

  await admin
    .from('profiles')
    .update({ department_id: departmentId })
    .eq('id', supervisor.id);

  revalidatePath('/departments');
  revalidatePath(`/departments/${departmentId}`);
  redirect(
    `/departments?status=${encodeURIComponent(
      `Departemen ${name} berhasil diperbarui.`
    )}`
  );
}

export async function createPeriodAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAuth(['admin_hrd']);

  const month = Number(formData.get('month'));
  const year = Number(formData.get('year'));

  if (!month || month < 1 || month > 12 || !year || year < 2024 || year > 2050) {
    return { error: 'Bulan (1–12) dan Tahun (2024–2050) harus valid.' };
  }

  const name = `${MONTHS_ID[month]} ${year}`;
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from('assessment_periods')
    .select('id')
    .eq('name', name)
    .maybeSingle();

  if (existing) {
    return { error: `Periode ${name} sudah terdaftar.` };
  }

  const { error } = await admin.from('assessment_periods').insert({
    name,
    month,
    year,
    status: 'draft',
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/periods');
  redirect(
    `/periods?status=${encodeURIComponent(
      `Periode ${name} berhasil dibuat dengan status Draft.`
    )}`
  );
}

export async function openPeriodAction(formData: FormData) {
  await requireAuth(['admin_hrd']);
  const periodId = Number(formData.get('period_id'));
  if (!periodId) return;

  const admin = createAdminClient();
  const { data: period } = await admin
    .from('assessment_periods')
    .select('id, name, opened_at')
    .eq('id', periodId)
    .single();

  if (!period) return;

  await admin
    .from('assessment_periods')
    .update({
      status: 'open',
      opened_at: period.opened_at ?? new Date().toISOString(),
    })
    .eq('id', periodId);

  revalidatePath('/periods');
  revalidatePath('/dashboard');
  redirect(
    `/periods?status=${encodeURIComponent(
      `Periode ${period.name} sekarang berstatus Terbuka.`
    )}`
  );
}

export async function closePeriodAction(formData: FormData) {
  await requireAuth(['admin_hrd']);
  const periodId = Number(formData.get('period_id'));
  if (!periodId) return;

  const admin = createAdminClient();
  const { data: period } = await admin
    .from('assessment_periods')
    .select('id, name')
    .eq('id', periodId)
    .single();

  if (!period) return;

  const [{ data: activeEmps }, { data: completedAssessments }] = await Promise.all([
    admin
      .from('profiles')
      .select('id')
      .eq('role', 'karyawan')
      .eq('is_active', true),
    admin
      .from('assessments')
      .select('employee_id')
      .eq('period_id', periodId)
      .eq('status', 'completed'),
  ]);

  const completedSet = new Set(
    (completedAssessments ?? []).map((a) => a.employee_id)
  );
  const remainingCount = (activeEmps ?? []).filter(
    (e) => !completedSet.has(e.id)
  ).length;

  if (remainingCount > 0) {
    redirect(
      `/periods?error=${encodeURIComponent(
        `Periode ${period.name} belum dapat ditutup karena masih ada ${remainingCount} karyawan yang belum selesai dinilai.`
      )}`
    );
  }

  await admin
    .from('assessment_periods')
    .update({
      status: 'closed',
      closed_at: new Date().toISOString(),
    })
    .eq('id', periodId);

  revalidatePath('/periods');
  revalidatePath('/dashboard');
  redirect(
    `/periods?status=${encodeURIComponent(
      `Periode ${period.name} telah ditutup dan hasil tersimpan sebagai riwayat.`
    )}`
  );
}
