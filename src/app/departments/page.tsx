import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { CreateDepartmentForm } from '@/components/CreateDepartmentForm';
import { updateDepartmentSupervisorAction } from '@/app/actions/hrd';
import { requireAuth, getOpenPeriod } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Department, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DepartmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const user = await requireAuth(['admin_hrd']);
  const openPeriod = await getOpenPeriod();
  const params = await searchParams;
  const admin = createAdminClient();

  const [{ data: deptsData }, { data: supervisorsData }, { data: employeesData }] =
    await Promise.all([
      admin.from('departments').select('*').order('name', { ascending: true }),
      admin
        .from('profiles')
        .select('*')
        .eq('role', 'supervisor')
        .eq('is_active', true)
        .order('name', { ascending: true }),
      admin
        .from('profiles')
        .select('id, department_id')
        .eq('role', 'karyawan')
        .eq('is_active', true),
    ]);

  const departments = (deptsData ?? []) as Department[];
  const supervisors = (supervisorsData ?? []) as Profile[];
  const employees = employeesData ?? [];

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      {params.status && (
        <div className="alert alert-success">{params.status}</div>
      )}
      {params.error && <div className="alert alert-danger">{params.error}</div>}

      <div className="page-head">
        <div>
          <p className="page-eyebrow">DATA INDUK / DEPARTEMEN</p>
          <h1 className="page-title">Kelola Departemen</h1>
          <p className="page-subtitle">
            Tambahkan departemen dan tetapkan tepat satu Supervisor aktif untuk
            setiap departemen.
          </p>
        </div>
      </div>

      <div className="grid-sidebar-right">
        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '16px' }}>
            Daftar Departemen
          </h2>
          {departments.length === 0 ? (
            <div className="empty-state">
              <p className="font-semibold">Belum Ada Departemen</p>
              <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
                Gunakan formulir di samping untuk menambahkan departemen baru
                dan menetapkan Supervisor aktif.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Departemen</th>
                    <th>Kode</th>
                    <th>Karyawan</th>
                    <th>Supervisor Aktif</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => {
                    const empCount = employees.filter(
                      (e) => e.department_id === dept.id
                    ).length;
                    return (
                      <tr key={dept.id}>
                        <td>
                          <Link
                            href={`/departments/${dept.id}`}
                            className="font-bold"
                            style={{ textDecoration: 'underline' }}
                          >
                            {dept.name}
                          </Link>
                        </td>
                        <td>
                          <span className="badge">{dept.code}</span>
                        </td>
                        <td>{empCount}</td>
                        <td>
                          <form
                            action={updateDepartmentSupervisorAction}
                            style={{
                              display: 'flex',
                              gap: '6px',
                              alignItems: 'center',
                            }}
                          >
                            <input
                              type="hidden"
                              name="department_id"
                              value={dept.id}
                            />
                            <input type="hidden" name="name" value={dept.name} />
                            <input type="hidden" name="code" value={dept.code} />
                            <select
                              name="supervisor_id"
                              className="form-control"
                              style={{
                                height: '34px',
                                fontSize: '12px',
                                minWidth: '170px',
                              }}
                              defaultValue={dept.supervisor_id ?? ''}
                              required
                            >
                              <option value="">-- Pilih Supervisor --</option>
                              {supervisors.map((sup) => (
                                <option key={sup.id} value={sup.id}>
                                  {sup.name}
                                </option>
                              ))}
                            </select>
                            <button
                              type="submit"
                              className="btn btn-outline btn-sm"
                            >
                              Simpan
                            </button>
                          </form>
                        </td>
                        <td>
                          <Link
                            href={`/departments/${dept.id}`}
                            className="btn btn-outline btn-sm"
                          >
                            Detail →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg" style={{ marginBottom: '14px' }}>
            + Tambah Departemen
          </h2>
          <CreateDepartmentForm supervisors={supervisors} />
        </div>
      </div>
    </AppShell>
  );
}
