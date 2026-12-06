'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface AuthFormState {
  error?: string;
  status?: string;
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Surel perusahaan dan kata sandi wajib diisi.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { error: 'Surel perusahaan atau password tidak sesuai.' };
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from('profiles')
    .select('is_active, must_change_password')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return { error: 'Akun Anda tidak aktif. Hubungi Admin HRD.' };
  }

  if (profile.must_change_password) {
    redirect('/change-password?warning=Silakan+ganti+password+sementara+Anda+terlebih+dahulu.');
  }

  redirect('/dashboard');
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login?status=Anda+telah+keluar+dari+sistem.');
}

export async function forgotPasswordAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();

  if (!email) {
    return { error: 'Surel perusahaan wajib diisi.' };
  }

  const admin = createAdminClient();
  const { data: existingProfile } = await admin
    .from('profiles')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (!existingProfile) {
    return { error: 'Surel perusahaan tidak terdaftar dalam sistem.' };
  }

  const headerList = await headers();
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host');
  const proto = headerList.get('x-forwarded-proto') ?? 'https';
  const origin = host
    ? `${proto}://${host}`
    : process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { error: `Gagal mengirim tautan pemulihan: ${error.message}` };
  }

  return {
    status: 'Tautan pengaturan ulang password telah dikirim ke surel perusahaan Anda.',
  };
}

export async function resetPasswordAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const password = String(formData.get('password') ?? '');
  const confirmation = String(formData.get('password_confirmation') ?? '');

  if (password.length < 8) {
    return { error: 'Password baru minimal 8 karakter.' };
  }

  if (password !== confirmation) {
    return { error: 'Konfirmasi password tidak cocok.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: 'Sesi pengaturan ulang tidak valid atau telah kedaluwarsa. Silakan minta tautan baru.',
    };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: error.message };
  }

  const admin = createAdminClient();
  await admin
    .from('profiles')
    .update({ must_change_password: false })
    .eq('id', user.id);

  await supabase.auth.signOut();
  redirect('/login?status=Password+berhasil+diatur+ulang.+Silakan+login.');
}

export async function changePasswordAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const currentPassword = String(formData.get('current_password') ?? '');
  const password = String(formData.get('password') ?? '');
  const confirmation = String(formData.get('password_confirmation') ?? '');

  if (!currentPassword) {
    return { error: 'Password saat ini wajib diisi.' };
  }
  if (password.length < 8) {
    return { error: 'Password baru minimal 8 karakter.' };
  }
  if (password !== confirmation) {
    return { error: 'Konfirmasi password tidak cocok.' };
  }
  if (password === currentPassword) {
    return { error: 'Password baru harus berbeda dengan password sementara.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect('/login');
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (verifyError) {
    return { error: 'Password saat ini tidak sesuai.' };
  }

  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) {
    return { error: updateError.message };
  }

  const admin = createAdminClient();
  await admin
    .from('profiles')
    .update({ must_change_password: false })
    .eq('id', user.id);

  redirect('/dashboard?status=Password+berhasil+diperbarui.+Selamat+datang+di+sistem!');
}
