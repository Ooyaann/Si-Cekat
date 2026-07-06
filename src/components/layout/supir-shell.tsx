'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ClipboardPlus, History, Home, LogOut, ShieldCheck, UserCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLogout } from '@/hooks/queries';

const NAV_KIRI = [{ href: '/supir/dashboard', label: 'Beranda', icon: Home }];
const NAV_KANAN = [
  { href: '/supir/riwayat', label: 'Riwayat', icon: History },
  { href: '/supir/profil', label: 'Profil', icon: UserCircle },
];

function ItemNav({
  href,
  label,
  icon: Icon,
  aktif,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  aktif: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition-colors',
        aktif ? 'text-primary-800' : 'text-slate-400 hover:text-slate-600',
      )}
    >
      <Icon className="size-5" />
      {label}
    </Link>
  );
}

export function SupirShell({ nama, children }: { nama: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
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
    <div className="min-h-dvh">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-primary-950 text-white">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/10">
              <ShieldCheck className="size-4.5 text-white" />
            </span>
            <div>
              <p className="text-sm font-bold leading-tight">SI-CEKAT</p>
              <p className="text-[10px] leading-tight text-primary-300">Portal Supir — {nama}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={keluar}
            aria-label="Keluar"
            title="Keluar"
            className="rounded-lg p-2 text-primary-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-4">{children}</main>

      {/* Bottom nav dengan CTA inspeksi di tengah */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex w-full max-w-3xl items-stretch px-2">
          {NAV_KIRI.map((item) => (
            <ItemNav key={item.href} {...item} aktif={pathname.startsWith(item.href)} />
          ))}

          <Link
            href="/supir/inspeksi/baru"
            className="relative -top-4 flex flex-1 flex-col items-center gap-0.5"
          >
            <span
              className={cn(
                'flex size-13 items-center justify-center rounded-full border-4 border-slate-100 shadow-md transition-colors',
                pathname.startsWith('/supir/inspeksi/baru')
                  ? 'bg-primary-800 text-white'
                  : 'bg-primary-700 text-white hover:bg-primary-800',
              )}
            >
              <ClipboardPlus className="size-6" />
            </span>
            <span className="text-[10px] font-semibold text-primary-800">Inspeksi</span>
          </Link>

          {NAV_KANAN.map((item) => (
            <ItemNav key={item.href} {...item} aktif={pathname.startsWith(item.href)} />
          ))}
        </div>
      </nav>
    </div>
  );
}
