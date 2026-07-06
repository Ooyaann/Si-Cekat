'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Bus,
  ClipboardList,
  FileBadge,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLogout, useNotifikasi } from '@/hooks/queries';

const NAV: { group: string; items: { href: string; label: string; icon: React.ElementType }[] }[] = [
  {
    group: 'Operasional',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/inspeksi', label: 'Riwayat Inspeksi', icon: ClipboardList },
      { href: '/admin/laporan', label: 'Laporan Berkala', icon: FileSpreadsheet },
    ],
  },
  {
    group: 'Master Data',
    items: [
      { href: '/admin/armada', label: 'Manajemen Armada', icon: Bus },
      { href: '/admin/supir', label: 'Manajemen Supir', icon: Users },
      { href: '/admin/dokumen', label: 'Pelacak Dokumen', icon: FileBadge },
    ],
  },
  {
    group: 'Tindak Lanjut',
    items: [
      { href: '/admin/perbaikan', label: 'Log Perbaikan', icon: Wrench },
      { href: '/admin/notifikasi', label: 'Pusat Notifikasi', icon: Bell },
    ],
  },
  {
    group: 'Sistem',
    items: [
      { href: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
      { href: '/admin/profil', label: 'Profil Saya', icon: UserCircle },
    ],
  },
];

function Sidebar({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-primary-950 text-primary-100">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-white/10">
          <ShieldCheck className="size-5 text-white" />
        </span>
        <div>
          <p className="text-sm font-bold tracking-wide text-white">SI-CEKAT</p>
          <p className="text-[10px] leading-tight text-primary-300">Cek Kelaikan Angkutan</p>
        </div>
      </div>

      <nav className="grow space-y-5 overflow-y-auto px-3 pb-6">
        {NAV.map((grup) => (
          <div key={grup.group}>
            <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-primary-400">
              {grup.group}
            </p>
            <ul className="space-y-0.5">
              {grup.items.map((item) => {
                const aktif = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                        aktif
                          ? 'bg-white/10 text-white'
                          : 'text-primary-200 hover:bg-white/5 hover:text-white',
                      )}
                    >
                      <item.icon className="size-4 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <p className="border-t border-white/10 px-5 py-3 text-[10px] text-primary-400">
        Sistem Informasi Ramp Check
      </p>
    </div>
  );
}

export function AdminShell({ nama, children }: { nama: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);
  const { data: notif } = useNotifikasi();
  const logout = useLogout();

  const keluar = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        router.replace('/login');
        router.refresh();
      },
    });
  };

  return (
    <div className="min-h-dvh lg:pl-64">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar pathname={pathname} />
      </aside>

      {/* Drawer mobile */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">
            <Sidebar pathname={pathname} onNavigate={() => setDrawer(false)} />
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setDrawer(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-primary-200 hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
          </aside>
        </div>
      )}

      {/* Topbar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 md:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Buka menu"
            onClick={() => setDrawer(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <p className="text-sm font-semibold text-slate-500">
            Portal Admin
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/admin/notifikasi"
            aria-label="Notifikasi"
            className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100"
          >
            <Bell className="size-5" />
            {(notif?.belumDibaca ?? 0) > 0 && (
              <span className="tnum absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {notif!.belumDibaca > 99 ? '99+' : notif!.belumDibaca}
              </span>
            )}
          </Link>

          <Link
            href="/admin/profil"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-800">
              {nama.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden text-sm font-semibold text-slate-700 sm:block">{nama}</span>
          </Link>

          <button
            type="button"
            onClick={keluar}
            aria-label="Keluar"
            title="Keluar"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] p-4 md:p-6">{children}</main>
    </div>
  );
}
