import { AppShell } from '@/components/AppShell';
import { getOpenPeriod, requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, openPeriod] = await Promise.all([
    requireAuth(),
    getOpenPeriod(),
  ]);

  return (
    <AppShell user={user} openPeriod={openPeriod}>
      {children}
    </AppShell>
  );
}
