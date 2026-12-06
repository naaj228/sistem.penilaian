'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { GuestShell } from '@/components/GuestShell';
import { PasswordInput } from '@/components/PasswordInput';
import { resetPasswordAction, type AuthFormState } from '@/app/actions/auth';

const initialState: AuthFormState = {};

export default function ResetPasswordPage() {
  const [state, formAction, pending] = useActionState(
    resetPasswordAction,
    initialState
  );

  return (
    <GuestShell>
      <p className="text-xs font-semibold" style={{ letterSpacing: '1px' }}>
        PEMULIHAN AKUN
      </p>
      <h2 className="text-3xl font-semibold" style={{ marginTop: '14px' }}>
        Atur Ulang Password
      </h2>
      <p className="text-sm text-muted" style={{ marginTop: '6px' }}>
        Masukkan password baru Anda di bawah ini.
      </p>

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
          <label className="form-label" htmlFor="password">
            Password Baru (min. 8 karakter)
          </label>
          <PasswordInput
            id="password"
            name="password"
            required
            minLength={8}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password_confirmation">
            Konfirmasi Password Baru
          </label>
          <PasswordInput
            id="password_confirmation"
            name="password_confirmation"
            required
            minLength={8}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          style={{ padding: '14px' }}
          disabled={pending}
        >
          {pending ? 'Menyimpan...' : 'Simpan Password Baru'}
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
