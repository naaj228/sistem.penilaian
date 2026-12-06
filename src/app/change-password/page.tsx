'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { GuestShell } from '@/components/GuestShell';
import { PasswordInput } from '@/components/PasswordInput';
import {
  changePasswordAction,
  logoutAction,
  type AuthFormState,
} from '@/app/actions/auth';

const initialState: AuthFormState = {};

function ChangePasswordForm() {
  const searchParams = useSearchParams();
  const warning = searchParams.get('warning');
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    initialState
  );

  return (
    <>
      <p className="text-xs font-semibold" style={{ letterSpacing: '1px' }}>
        KEAMANAN AKUN
      </p>
      <h2 className="text-3xl font-semibold" style={{ marginTop: '14px' }}>
        Ganti Password Sementara
      </h2>
      <p className="text-sm text-muted" style={{ marginTop: '6px' }}>
        Demi keamanan, Anda wajib mengganti password sementara sebelum mengakses
        sistem.
      </p>

      {warning && (
        <div
          className="alert alert-warning"
          style={{ marginTop: '16px', marginBottom: 0 }}
        >
          {warning}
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
          <label className="form-label" htmlFor="current_password">
            Password Sementara Saat Ini
          </label>
          <PasswordInput
            id="current_password"
            name="current_password"
            required
          />
        </div>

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
          {pending ? 'Memperbarui...' : 'Perbarui Password & Masuk →'}
        </button>
      </form>

      <form action={logoutAction} style={{ marginTop: '12px' }}>
        <button type="submit" className="btn btn-outline btn-block">
          Keluar
        </button>
      </form>
    </>
  );
}

export default function ChangePasswordPage() {
  return (
    <GuestShell>
      <Suspense fallback={<p className="text-sm text-muted">Memuat...</p>}>
        <ChangePasswordForm />
      </Suspense>
    </GuestShell>
  );
}
