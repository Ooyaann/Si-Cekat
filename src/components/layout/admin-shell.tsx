'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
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
  UserCircle,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLogout, useNotifikasi } from '@/hooks/queries';
import { LogoLockup } from '@/components/brand/logo';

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

/** Judul halaman aktif untuk topbar (item nav terpanjang yang cocok). */
function judulHalaman(pathname: string): string {
  const semua = NAV.flatMap((g) => g.items);
  const cocok = semua
    .filter((item) => pathname.startsWith(item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
  if (!cocok) return 'Portal Admin';
  if (pathname !== cocok.href && cocok.href === '/admin/inspeksi') return 'Detail Inspeksi';
  if (pathname !== cocok.href && cocok.href === '/admin/armada') return 'Detail Armada';
  return cocok.label;
}

function Sidebar({ pathname, onNavigate, nama }: { pathname: string; onNavigate?: () => void; nama: string }) {
  return (
    <div className="flex h-full flex-col bg-primary-950 text-primary-100">
      <div className="px-5 py-5">
        <LogoLockup dark />
      </div>

      <nav className="grow space-y-5 overflow-y-auto px-3 pb-4">
        {NAV.map((grup) => (
          <div key={grup.group}>
            <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-primary-400">
              {grup.group}
            </p>
            <ul className="space-y-0.5">
              {grup.items.map((item) => {
                const aktif = pathname.startsWith(item.href);
                return (
                  <li key={item.href} className="relative">
                    {aktif && (
                      <motion.span
                        layoutId="admin-nav-aktif"
                        className="absolute inset-0 rounded-lg bg-white/10"
                        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      >
                        <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary-400" />
                      </motion.span>
                    )}
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        'relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                        aktif ? 'text-white' : 'text-primary-200 hover:bg-white/5 hover:text-white',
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

      {/* Footer profil */}
      <div className="flex items-center gap-2.5 border-t border-white/10 px-5 py-3.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
          {nama.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">{nama}</p>
          <p className="text-[10px] text-primary-400">Administrator</p>
        </div>
      </div>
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
        <Sidebar pathname={pathname} nama={nama} />
      </aside>

      {/* Drawer mobile */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setDrawer(false)} />
          <motion.aside
            initial={{ x: -60, opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 36 }}
            className="absolute inset-y-0 left-0 w-72"
          >
            <Sidebar pathname={pathname} nama={nama} onNavigate={() => setDrawer(false)} />
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setDrawer(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-primary-200 hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
          </motion.aside>
        </div>
      )}

      {/* Topbar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="Buka menu"
            onClick={() => setDrawer(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 active:scale-95 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <p className="truncate text-sm font-bold text-slate-800">{judulHalaman(pathname)}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            href="/admin/notifikasi"
            aria-label="Notifikasi"
            className="relative rounded-lg p-2 text-slate-500 transition-all hover:bg-slate-100 active:scale-95"
          >
            <Bell className="size-5" />
            {(notif?.belumDibaca ?? 0) > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className="tnum absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white"
              >
                {notif!.belumDibaca > 99 ? '99+' : notif!.belumDibaca}
              </motion.span>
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
            className="rounded-lg p-2 text-slate-500 transition-all hover:bg-red-50 hover:text-red-600 active:scale-95"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] p-4 md:p-6">{children}</main>
    </div>
  );
}
