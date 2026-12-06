'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { GuestShell } from '@/components/GuestShell';
import { PasswordInput } from '@/components/PasswordInput';
import { loginAction, type AuthFormState } from '@/app/actions/auth';

const initialState: AuthFormState = {};

function LoginForm() {
  const searchParams = useSearchParams();
  const urlStatus = searchParams.get('status');
  const urlError = searchParams.get('error');

  const [state, formAction, pending] = useActionState(loginAction, initialState);

  const displayError = state.error ?? urlError;
  const displayStatus = state.status ?? urlStatus;

  return (
    <>
      <p className="text-xs font-semibold" style={{ letterSpacing: '1px' }}>
        SELAMAT DATANG KEMBALI
      </p>
      <h2 className="text-3xl font-semibold" style={{ marginTop: '14px' }}>
        Masuk ke ruang kerja
      </h2>
      <p className="text-sm text-muted" style={{ marginTop: '6px' }}>
        Gunakan surel perusahaan dan password Anda untuk melanjutkan.
      </p>

      {displayStatus && (
        <div
          className="alert alert-success"
          style={{ marginTop: '16px', marginBottom: 0 }}
        >
          {displayStatus}
        </div>
      )}
      {displayError && (
        <div
          className="alert alert-danger"
          style={{ marginTop: '16px', marginBottom: 0 }}
        >
          {displayError}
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

        <div className="form-group">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '6px',
            }}
          >
            <label
              className="form-label"
              htmlFor="password"
              style={{ marginBottom: 0 }}
            >
              Kata Sandi
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold"
              style={{ textDecoration: 'underline' }}
            >
              Lupa Password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            placeholder="••••••••"
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          style={{ marginTop: '22px', padding: '14px' }}
          disabled={pending}
        >
          {pending ? 'Memproses...' : 'Masuk ke akun \u00A0→'}
        </button>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <GuestShell>
      <Suspense fallback={<p className="text-sm text-muted">Memuat...</p>}>
        <LoginForm />
      </Suspense>
    </GuestShell>
  );
}
