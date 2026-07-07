'use client';

import Link from 'next/link';
import { AlertOctagon, AlertTriangle, CheckCheck, Info, Trash2 } from 'lucide-react';
import { useAksiNotifikasi, useNotifikasi } from '@/hooks/queries';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { KartuPush } from '@/components/notifikasi/kartu-push';
import { formatRelatif } from '@/lib/format';
import { cn } from '@/lib/cn';

const IKON = {
  kritis: <AlertOctagon className="size-5 text-red-600" />,
  peringatan: <AlertTriangle className="size-5 text-amber-600" />,
  info: <Info className="size-5 text-primary-600" />,
};

export default function PusatNotifikasiPage() {
  const { data, isLoading, isError, refetch } = useNotifikasi();
  const aksi = useAksiNotifikasi();

  const daftar = data?.daftar ?? [];

  return (
    <>
      <PageHeader
        title="Pusat Notifikasi"
        description="Kejadian penting yang diturunkan dari data terkini — armada tidak layak, dokumen habis, indikasi kecurangan"
        action={
          <>
            <Button
              variant="secondary"
              onClick={() => aksi.mutate({ aksi: 'bacaSemua' })}
              disabled={daftar.every((n) => n.dibaca)}
            >
              <CheckCheck className="size-4" /> Tandai Semua Dibaca
            </Button>
            <Button
              variant="ghost"
              onClick={() => aksi.mutate({ aksi: 'bersihkan' })}
              disabled={daftar.length === 0}
            >
              <Trash2 className="size-4" /> Bersihkan
            </Button>
          </>
        }
      />

      <div className="mb-4">
        <KartuPush />
      </div>

      <Card>
        {isLoading ? (
          <TabelSkeleton />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : daftar.length === 0 ? (
          <EmptyState
            title="Tidak ada notifikasi"
            description="Semua aman — notifikasi baru akan muncul otomatis saat ada kejadian penting."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {daftar.map((n) => {
              const konten = (
                <div className="flex gap-3.5 px-5 py-4">
                  <span className="mt-0.5 shrink-0">{IKON[n.tipe]}</span>
                  <div className="min-w-0 grow">
                    <div className="flex items-center gap-2">
                      <p className={cn('text-sm', n.dibaca ? 'font-medium text-slate-600' : 'font-bold text-slate-900')}>
                        {n.judul}
                      </p>
                      {!n.dibaca && <span className="size-2 shrink-0 rounded-full bg-primary-600" aria-label="Belum dibaca" />}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">{n.pesan}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatRelatif(n.waktu)}</p>
                  </div>
                </div>
              );

              const tandaiBaca = () => {
                if (!n.dibaca) aksi.mutate({ aksi: 'baca', key: n.key });
              };

              return n.href ? (
                <Link
                  key={n.key}
                  href={n.href}
                  onClick={tandaiBaca}
                  className={cn('block transition-colors hover:bg-slate-50', !n.dibaca && 'bg-primary-50/40')}
                >
                  {konten}
                </Link>
              ) : (
                <button
                  key={n.key}
                  type="button"
                  onClick={tandaiBaca}
                  className={cn(
                    'block w-full text-left transition-colors hover:bg-slate-50',
                    !n.dibaca && 'bg-primary-50/40',
                  )}
                >
                  {konten}
                </button>
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}
