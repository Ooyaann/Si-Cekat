'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ClipboardPlus, History, Home, LogOut, UserCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLogout } from '@/hooks/queries';
import { LogoLockup } from '@/components/brand/logo';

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
      className="relative flex flex-1 flex-col items-center justify-center py-1 transition-transform active:scale-95 group"
    >
      <div className="relative flex size-10 items-center justify-center">
        {/* Bulatan aktif dengan gradasi resmi sesuai tema SI-CEKAT (Biru Dinas) */}
        <div
          className={cn(
            'absolute inset-0 rounded-full bg-gradient-to-tr from-primary-700 to-primary-500 shadow-md shadow-primary-900/20 border border-white/10 opacity-0 scale-75'
          )}
          style={{
            transform: aktif ? 'scale(1)' : 'scale(0.75)',
            opacity: aktif ? 1 : 0,
            transition: 'transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.28s ease-out',
          }}
        />
        <Icon
          className={cn(
            'relative size-5.5 transition-colors duration-300 z-10',
            aktif ? 'text-white' : 'text-slate-400 group-hover:text-slate-500',
          )}
        />
      </div>
      <span
        className={cn(
          'relative text-[10px] font-bold transition-colors duration-300 mt-1',
          aktif ? 'text-primary-700 font-extrabold' : 'text-slate-400 group-hover:text-slate-500',
        )}
      >
        {label}
      </span>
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
          <LogoLockup dark subtitle={`Portal Supir — ${nama}`} />
          <button
            type="button"
            onClick={keluar}
            aria-label="Keluar"
            title="Keluar"
            className="rounded-lg p-2 text-primary-200 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-4">{children}</main>

      {/* Bottom nav: 4 tabs with smooth sliding active circle background */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-lg backdrop-blur-sm">
        <div className="mx-auto flex h-18 w-full max-w-3xl items-center justify-around px-4">
          <ItemNav href="/supir/dashboard" label="Beranda" icon={Home} aktif={pathname === '/supir/dashboard'} />
          <ItemNav href="/supir/riwayat" label="Riwayat" icon={History} aktif={pathname.startsWith('/supir/riwayat')} />
          <ItemNav href="/supir/inspeksi/baru" label="Inspeksi" icon={ClipboardPlus} aktif={pathname.startsWith('/supir/inspeksi/baru')} />
          <ItemNav href="/supir/profil" label="Profil" icon={UserCircle} aktif={pathname.startsWith('/supir/profil')} />
        </div>
      </nav>
    </div>
  );
}
