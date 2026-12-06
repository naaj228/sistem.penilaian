import { cache } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { AssessmentPeriod, Profile, UserRole } from '@/lib/types';

export const getCurrentUserProfile = cache(async (): Promise<Profile | null> => {
  const reqHeaders = await headers();
  let userId = reqHeaders.get('x-auth-user-id');

  if (!userId) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;
    userId = user.id;
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (!profile) return null;
  return profile as Profile;
});

export async function requireAuth(allowedRoles?: UserRole[]): Promise<Profile> {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    redirect('/login');
  }

  if (!profile.is_active) {
    redirect('/login?error=Akun+Anda+tidak+aktif.+Hubungi+Admin+HRD.');
  }

  if (profile.must_change_password) {
    redirect('/change-password');
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    redirect('/dashboard?error=Anda+tidak+memiliki+akses+ke+halaman+tersebut.');
  }

  return profile;
}

export const getOpenPeriod = cache(async (): Promise<AssessmentPeriod | null> => {
  const admin = createAdminClient();
  const { data } = await admin
    .from('assessment_periods')
    .select('*')
    .eq('status', 'open')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as AssessmentPeriod | null) ?? null;
});
