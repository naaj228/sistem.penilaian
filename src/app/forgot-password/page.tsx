'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { GuestShell } from '@/components/GuestShell';
import { forgotPasswordAction, type AuthFormState } from '@/app/actions/auth';

const initialState: AuthFormState = {};

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(
    forgotPasswordAction,
    initialState
  );

  return (
    <GuestShell>
      <p className="text-xs font-semibold" style={{ letterSpacing: '1px' }}>
        PEMULIHAN AKUN
      </p>
      <h2 className="text-3xl font-semibold" style={{ marginTop: '14px' }}>
        Lupa Password
      </h2>
      <p className="text-sm text-muted" style={{ marginTop: '6px' }}>
        Masukkan surel perusahaan terdaftar untuk menerima tautan pengaturan
        ulang password.
      </p>

      {state.status && (
        <div
          className="alert alert-success"
          style={{ marginTop: '16px', marginBottom: 0 }}
        >
          {state.status}
        </div>
      )}
      {state.error && (
        <div
          className="alert alert-danger"
          style={{ marginTop: '16px', marginBottom: 0 }}
        >
          {state.error}
        </div>
      )}

      <form action={formAction} style={{ marginTop: '24px' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Surel Perusahaan
          </label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-control"
            placeholder="nama@megajaya.co.id"
            required
            autoFocus
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          style={{ padding: '14px' }}
          disabled={pending}
        >
          {pending ? 'Mengirim...' : 'Kirim Tautan Pemulihan'}
        </button>
        <Link
          href="/login"
          className="btn btn-outline btn-block"
          style={{ marginTop: '12px' }}
        >
          ← Kembali ke Login
        </Link>
      </form>
    </GuestShell>
  );
}
