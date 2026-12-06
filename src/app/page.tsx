import { redirect } from 'next/navigation';
import { getCurrentUserProfile } from '@/lib/auth';

export default async function HomePage() {
  const profile = await getCurrentUserProfile();
  if (profile) {
    redirect(profile.must_change_password ? '/change-password' : '/dashboard');
  }
  redirect('/login');
}
