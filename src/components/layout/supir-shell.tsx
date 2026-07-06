'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ClipboardPlus, History, Home, LogOut, UserCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLogout } from '@/hooks/queries';
import { LogoLockup } from '@/components/brand/logo';

const NAV = [
  { href: '/supir/dashboard', label: 'Beranda', icon: Home },
  { href: '/supir/riwayat', label: 'Riwayat', icon: History },
  { href: '/supir/profil', label: 'Profil', icon: UserCircle },
] as const;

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
      className="relative flex flex-1 flex-col items-center gap-0.5 py-2 transition-transform active:scale-95"
    >
      {/* Pil indikator yang meluncur mengikuti tab aktif */}
      <AnimatePresence>
        {aktif && (
          <motion.span
            layoutId="supir-nav-pill"
            className="absolute inset-x-3 top-1 bottom-1 rounded-xl bg-primary-100"
            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
      <Icon
        className={cn(
          'relative size-5 transition-colors',
          aktif ? 'text-primary-800' : 'text-slate-400',
        )}
      />
      <span
        className={cn(
          'relative text-[10px] font-semibold transition-colors',
          aktif ? 'text-primary-800' : 'text-slate-400',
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

  const diFormInspeksi = pathname.startsWith('/supir/inspeksi/baru');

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

      {/* Bottom nav: 3 tab + FAB inspeksi di tengah */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-3xl items-stretch px-2">
          <ItemNav {...NAV[0]} aktif={pathname.startsWith(NAV[0].href)} />
          <ItemNav {...NAV[1]} aktif={pathname.startsWith(NAV[1].href)} />

          {/* FAB Inspeksi — aksi utama, membesar saat menjadi halaman aktif */}
          <Link
            href="/supir/inspeksi/baru"
            className="relative -top-4 flex flex-1 flex-col items-center gap-0.5"
          >
            <motion.span
              animate={diFormInspeksi ? { scale: 1.08 } : { scale: 1 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={cn(
                'flex size-13 items-center justify-center rounded-full border-4 shadow-md transition-colors',
                diFormInspeksi
                  ? 'border-primary-200 bg-primary-800 text-white shadow-primary-900/30'
                  : 'border-slate-100 bg-primary-700 text-white hover:bg-primary-800',
              )}
            >
              <ClipboardPlus className="size-6" />
            </motion.span>
            <span
              className={cn(
                'text-[10px] font-semibold transition-colors',
                diFormInspeksi ? 'text-primary-800' : 'text-slate-400',
              )}
            >
              Inspeksi
            </span>
          </Link>

          <ItemNav {...NAV[2]} aktif={pathname.startsWith(NAV[2].href)} />
        </div>
      </nav>
    </div>
  );
}
