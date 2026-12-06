'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import {
  createEmployeeAction,
  updateEmployeeAction,
  type ActionState,
} from '@/app/actions/hrd';
import type { Department, Profile, UserRole } from '@/lib/types';

interface DepartmentOption extends Omit<Department, 'supervisor'> {
  supervisor?: { id: string; name: string } | null;
}

interface EmployeeFormProps {
  departments: DepartmentOption[];
  employee?: Profile;
}

const initialState: ActionState = {};

export function EmployeeForm({ departments, employee }: EmployeeFormProps) {
  const isEdit = Boolean(employee);
  const boundAction = employee
    ? updateEmployeeAction.bind(null, employee.id)
    : createEmployeeAction;

  const [state, formAction, pending] = useActionState(boundAction, initialState);
  const [role, setRole] = useState<UserRole>(employee?.role ?? 'karyawan');
  const [departmentId, setDepartmentId] = useState<string>(
    employee?.department_id ? String(employee.department_id) : ''
  );

  const selectedDept = departments.find((d) => String(d.id) === departmentId);
  const supervisorPreview = !departmentId
    ? ''
    : selectedDept?.supervisor?.name
    ? selectedDept.supervisor.name
    : isEdit
    ? 'Belum ada Supervisor aktif'
    : 'Belum ada Supervisor aktif pada departemen ini';

  return (
    <>
      {state.status && (
        <div className="alert alert-success">{state.status}</div>
      )}

      {state.tempAccount && (
        <div className="alert alert-warning">
          <strong>
            Informasi Akun &amp; Password Sementara (Harap Dicatat / Diberikan
            ke Karyawan):
          </strong>
          <br />
          Nama: <strong>{state.tempAccount.name}</strong> | Surel:{' '}
          <strong>{state.tempAccount.email}</strong> | Password Sementara:{' '}
          <code
            style={{
              background: '#fff',
              padding: '2px 6px',
              borderRadius: '4px',
              fontWeight: 700,
            }}
          >
            {state.tempAccount.password}
          </code>
          <br />
          <span className="text-xs">
            Karyawan wajib mengganti password sementara ini saat login pertama
            kali.
          </span>
          <div style={{ marginTop: '10px' }}>
            <Link href="/employees" className="btn btn-primary btn-sm">
              Kembali ke Daftar Karyawan →
            </Link>
          </div>
        </div>
      )}

      {state.error && <div className="alert alert-danger">{state.error}</div>}

      <div className="card" style={{ maxWidth: '680px' }}>
        <form action={formAction}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Nama Lengkap
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-control"
              defaultValue={employee?.name ?? ''}
              required
              placeholder="Contoh: Aditya Pratama"
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="nik">
                NIK
              </label>
              <input
                type="text"
                id="nik"
                name="nik"
                className="form-control"
                defaultValue={employee?.nik ?? ''}
                required
                placeholder="Contoh: MJ-021"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Surel Perusahaan
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                defaultValue={employee?.email ?? ''}
                required
                placeholder="nama@megajaya.co.id"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="job_title">
                Jabatan
              </label>
              <input
                type="text"
                id="job_title"
                name="job_title"
                className="form-control"
                defaultValue={employee?.job_title ?? ''}
                required
                placeholder="Contoh: Staf Operasional"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="role">
                Role Pengguna
              </label>
              <select
                id="role"
                name="role"
                className="form-control"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                required
              >
                <option value="karyawan">Karyawan</option>
                <option value="supervisor">Supervisor</option>
                <option value="manager_hrd">Manager HRD</option>
                <option value="admin_hrd">Admin HRD</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="department_id">
              Departemen
            </label>
            <select
              id="department_id"
              name="department_id"
              className="form-control"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
            >
              <option value="">-- Pilih Departemen --</option>
              {departments.map((dept) => (
                <option key={dept.id} value={String(dept.id)}>
                  {dept.name} ({dept.code}){' '}
                  {dept.supervisor ? '' : '— [Belum ada Supervisor]'}
                </option>
              ))}
            </select>
            {!isEdit && (
              <p className="text-xs text-muted" style={{ marginTop: '4px' }}>
                Departemen baru harus memiliki Supervisor aktif di menu Kelola
                Departemen sebelum digunakan untuk Karyawan.
              </p>
            )}
          </div>

          {role === 'karyawan' && (
            <div className="form-group">
              <label className="form-label" htmlFor="supervisor_preview">
                Supervisor Penilai (Otomatis)
              </label>
              <input
                type="text"
                id="supervisor_preview"
                className="form-control"
                readOnly
                value={supervisorPreview}
                placeholder="Pilih departemen untuk menampilkan Supervisor Penilai"
              />
            </div>
          )}

          {isEdit && (
            <div className="form-group">
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  name="is_active"
                  value="1"
                  defaultChecked={employee?.is_active ?? true}
                />
                <span className="text-sm font-semibold">Akun Aktif</span>
              </label>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={pending}
            >
              {pending
                ? 'Menyimpan...'
                : isEdit
                ? 'Simpan Perubahan'
                : 'Simpan & Buat Akun'}
            </button>
            <Link href="/employees" className="btn btn-outline">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
