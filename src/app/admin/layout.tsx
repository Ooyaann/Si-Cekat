import { getSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/layout/admin-shell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Proxy middleware sudah memastikan session ADMIN ada di rute /admin/**
  const session = await getSession();
  return <AdminShell nama={session?.nama ?? 'Admin'}>{children}</AdminShell>;
}
