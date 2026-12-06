import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { EmployeeForm } from '@/components/EmployeeForm';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Department } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function CreateEmployeePage() {
  const user = await requireAuth(['admin_hrd']);
  const openPeriod = await getOpenPeriod();
  const admin = createAdminClient();

  const [{ data: deptsData }, { data: supervisorsData }] = await Promise.all([
    admin
      .from('departments')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    admin.from('profiles').select('id, name').eq('role', 'supervisor'),
  ]);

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
          <p className="page-eyebrow">DATA INDUK / TAMBAH KARYAWAN</p>
          <h1 className="page-title">Tambah Karyawan Baru</h1>
          <p className="page-subtitle">
            Sistem akan membuat akun login dan menghasilkan password sementara
            secara otomatis.
          </p>
        </div>
        <Link href="/employees" className="btn btn-outline">
          ← Kembali
        </Link>
      </div>

      <EmployeeForm departments={departments} />
    </AppShell>
  );
}
