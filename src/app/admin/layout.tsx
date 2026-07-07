import { getSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/layout/admin-shell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Proxy middleware sudah memastikan session ADMIN/PETUGAS ada di rute /admin/**
  const session = await getSession();
  const role = session?.role === 'PETUGAS' ? 'PETUGAS' : 'ADMIN';
  return (
    <AdminShell nama={session?.nama ?? 'Admin'} role={role}>
      {children}
    </AdminShell>
  );
}
