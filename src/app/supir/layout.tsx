import { getSession } from '@/lib/auth/session';
import { SupirShell } from '@/components/layout/supir-shell';

export default async function SupirLayout({ children }: { children: React.ReactNode }) {
  // Proxy middleware sudah memastikan session SUPIR ada di rute /supir/**
  const session = await getSession();
  return <SupirShell nama={session?.nama ?? 'Supir'}>{children}</SupirShell>;
}
