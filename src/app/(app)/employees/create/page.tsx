import Link from 'next/link';
import { EmployeeForm } from '@/components/EmployeeForm';
import { requireAuth } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Department } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function CreateEmployeePage() {
  const admin = createAdminClient();

  const [, { data: deptsData }, { data: supervisorsData }] = await Promise.all([
    requireAuth(['admin_hrd']),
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
    <>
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
    </>
  );
}
