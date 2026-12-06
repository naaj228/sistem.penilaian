import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { ConfirmSubmitButton } from '@/components/ConfirmSubmitButton';
import { deleteEmployeeAction } from '@/app/actions/hrd';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/constants';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    department_id?: string;
    role?: string;
    status?: string;
    error?: string;
  }>;
}) {
  const [user, openPeriod, params] = await Promise.all([
    requireAuth(['admin_hrd', 'manager_hrd']),
    getOpenPeriod(),
    searchParams,
  ]);

  const search = (params.search ?? '').trim();
  const deptFilter = (params.department_id ?? '').trim();
  const roleFilter = (params.role ?? '').trim();

  const admin = createAdminClient();
  let query = admin
    .from('profiles')
    .select('*')
    .order('name', { ascending: true });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,nik.ilike.%${search}%,email.ilike.%${search}%`
    );
  }
  if (roleFilter) {
    query = query.eq('role', roleFilter);
  }
  if (deptFilter) {
    query = query.eq('department_id', Number(deptFilter));
  }

  const [{ data: usersData }, { data: deptsData }, { data: supervisorProfiles }] =
    await Promise.all([
      query,
      admin
        .from('departments')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true }),
      admin.from('profiles').select('id, name').eq('role', 'supervisor'),
    ]);

  const users = (usersData ?? []) as Profile[];
  const departments = (deptsData ?? []) as Department[];
  const profileNameMap = new Map(
    (supervisorProfiles ?? []).map((p) => [p.id, p.name])
  );
  const deptMap = new Map(departments.map((d) => [d.id, d]));

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      {params.status && (
        <div className="alert alert-success">{params.status}</div>
      )}
      {params.error && <div className="alert alert-danger">{params.error}</div>}

      <div className="page-head">
        <div>
          <p className="page-eyebrow">DATA INDUK</p>
          <h1 className="page-title">Data Karyawan &amp; Akun</h1>
          <p className="page-subtitle">
            Kelola identitas karyawan, role akses, departemen, dan supervisor
            penilai otomatis.
          </p>
        </div>
        {user.role === 'admin_hrd' && (
          <Link href="/employees/create" prefetch={false} className="btn btn-primary">
            + Tambah Karyawan
          </Link>
        )}
      </div>

      <div className="card">
        <form
          method="GET"
          action="/employees"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '20px',
          }}
        >
          <input
            type="text"
            name="search"
            defaultValue={search}
            className="form-control"
            style={{ maxWidth: '280px' }}
            placeholder="Cari nama, NIK, atau surel..."
          />
          <select
            name="department_id"
            defaultValue={deptFilter}
            className="form-control"
            style={{ maxWidth: '200px' }}
          >
            <option value="">Semua Departemen</option>
            {departments.map((dept) => (
              <option key={dept.id} value={String(dept.id)}>
                {dept.name}
              </option>
            ))}
          </select>
          <select
            name="role"
            defaultValue={roleFilter}
            className="form-control"
            style={{ maxWidth: '180px' }}
          >
            <option value="">Semua Role</option>
            <option value="admin_hrd">Admin HRD</option>
            <option value="manager_hrd">Manager HRD</option>
            <option value="supervisor">Supervisor</option>
            <option value="karyawan">Karyawan</option>
          </select>
          <button type="submit" className="btn btn-outline">
            Cari
          </button>
        </form>

        {users.length === 0 ? (
          <div className="empty-state">
            <p className="font-semibold">Belum Ada Data Karyawan</p>
            <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
              Silakan tambahkan data karyawan atau sesuaikan filter pencarian.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Karyawan</th>
                  <th>NIK</th>
                  <th>Surel Perusahaan</th>
                  <th>Departemen</th>
                  <th>Supervisor Penilai</th>
                  <th>Role</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((emp) => {
                  const dept = emp.department_id
                    ? deptMap.get(emp.department_id)
                    : null;
                  const supName = dept?.supervisor_id
                    ? profileNameMap.get(dept.supervisor_id)
                    : null;

                  return (
                    <tr key={emp.id}>
                      <td>
                        <Link
                          href={`/employees/${emp.id}`}
                          prefetch={false}
                          className="font-bold"
                          style={{ textDecoration: 'underline' }}
                        >
                          {emp.name}
                        </Link>
                        <div className="text-xs text-muted">{emp.job_title}</div>
                      </td>
                      <td>{emp.nik}</td>
                      <td>{emp.email}</td>
                      <td>{dept?.name ?? '—'}</td>
                      <td>
                        {emp.role === 'karyawan' ? (
                          supName ?? 'Belum ditetapkan'
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>
                        <span className="badge">{ROLE_LABELS[emp.role]}</span>
                      </td>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            gap: '6px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <Link
                            href={`/employees/${emp.id}`}
                            prefetch={false}
                            className="btn btn-outline btn-sm"
                          >
                            Detail
                          </Link>
                          {user.role === 'admin_hrd' && (
                            <>
                              <Link
                                href={`/employees/${emp.id}/edit`}
                                prefetch={false}
                                className="btn btn-outline btn-sm"
                              >
                                Ubah
                              </Link>
                              {user.id !== emp.id && (
                                <form action={deleteEmployeeAction}>
                                  <input
                                    type="hidden"
                                    name="employee_id"
                                    value={emp.id}
                                  />
                                  <ConfirmSubmitButton
                                    message={`Hapus data ${emp.name}?`}
                                    className="btn btn-danger btn-sm"
                                  >
                                    Hapus
                                  </ConfirmSubmitButton>
                                </form>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
