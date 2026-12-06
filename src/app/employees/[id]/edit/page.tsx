import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { EmployeeForm } from '@/components/EmployeeForm';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth(['admin_hrd']);
  const openPeriod = await getOpenPeriod();
  const { id } = await params;
  const admin = createAdminClient();

  const [{ data: employeeData }, { data: deptsData }, { data: supervisorsData }] =
    await Promise.all([
      admin.from('profiles').select('*').eq('id', id).maybeSingle(),
      admin
        .from('departments')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true }),
      admin.from('profiles').select('id, name').eq('role', 'supervisor'),
    ]);

  if (!employeeData) {
    notFound();
  }

  const employee = employeeData as Profile;
  const supMap = new Map(
    (supervisorsData ?? []).map((s) => [s.id, { id: s.id, name: s.name }])
  );
  const departments = ((deptsData ?? []) as Department[]).map((d) => ({
    ...d,
    supervisor: d.supervisor_id ? supMap.get(d.supervisor_id) ?? null : null,
  }));

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">DATA INDUK / UBAH KARYAWAN</p>
          <h1 className="page-title">Ubah Data: {employee.name}</h1>
        </div>
        <Link href="/employees" className="btn btn-outline">
          ← Kembali
        </Link>
      </div>

      <EmployeeForm departments={departments} employee={employee} />
    </AppShell>
  );
}
