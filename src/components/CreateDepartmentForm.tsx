'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { createDepartmentAction, type ActionState } from '@/app/actions/hrd';
import type { Profile } from '@/lib/types';

const initialState: ActionState = {};

export function CreateDepartmentForm({
  supervisors,
}: {
  supervisors: Profile[];
}) {
  const [state, formAction, pending] = useActionState(
    createDepartmentAction,
    initialState
  );

  if (supervisors.length === 0) {
    return (
      <div className="alert alert-warning" style={{ marginBottom: 0 }}>
        Belum ada akun dengan role <strong>Supervisor</strong>. Buat akun
        Supervisor terlebih dahulu di menu{' '}
        <Link href="/employees/create" style={{ textDecoration: 'underline' }}>
          Tambah Karyawan
        </Link>
        .
      </div>
    );
  }

  return (
    <form action={formAction}>
      {state.error && <div className="alert alert-danger">{state.error}</div>}
      <div className="form-group">
        <label className="form-label" htmlFor="name">
          Nama Departemen
        </label>
        <input
          type="text"
          id="name"
          name="name"
          className="form-control"
          required
          placeholder="Contoh: Operasional"
        />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="code">
          Kode Departemen
        </label>
        <input
          type="text"
          id="code"
          name="code"
          className="form-control"
          required
          placeholder="Contoh: OPR"
        />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="supervisor_id">
          Supervisor Aktif
        </label>
        <select
          id="supervisor_id"
          name="supervisor_id"
          className="form-control"
          required
        >
          <option value="">-- Pilih Supervisor --</option>
          {supervisors.map((sup) => (
            <option key={sup.id} value={sup.id}>
              {sup.name} ({sup.nik})
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={pending}
      >
        {pending ? 'Menyimpan...' : 'Simpan Departemen'}
      </button>
    </form>
  );
}
