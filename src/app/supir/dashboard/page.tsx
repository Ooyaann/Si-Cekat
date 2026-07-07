'use client';

import Link from 'next/link';
import { AlertTriangle, Bus, ChevronRight, ClipboardPlus } from 'lucide-react';
import { useInspeksiList, useMe } from '@/hooks/queries';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { StatusBadge, DokumenBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/states';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { BannerDraft } from '@/components/inspeksi/banner-draft';
import { formatTanggal, formatWaktu } from '@/lib/format';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

export default function DashboardSupirPage() {
  const { data: me, isLoading } = useMe();
  const { data: riwayat } = useInspeksiList({ page: 1, pageSize: 3 });

  if (isLoading) return <DetailSkeleton />;

  const supir = me?.supir;
  const bus = supir?.kendaraanAktif;
  const sisaSim = supir
    ? Math.ceil((new Date(supir.masaBerlakuSIM).getTime() - Date.now()) / MS_PER_HARI)
    : null;

  return (
    <div className="space-y-4">
      <BannerDraft />

      {/* Sapaan + CTA */}
      <Card className="overflow-hidden shadow-md shadow-slate-900/5 border border-slate-200/50">
        <div className="bg-gradient-to-r from-primary-950 via-primary-900 to-primary-950 p-6 text-white relative">
          <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
            <Bus className="size-20" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary-300">Selamat bertugas,</p>
          <h1 className="text-xl font-black mt-1 leading-tight tracking-tight">{me?.nama}</h1>
          <p className="mt-1 font-mono text-[10px] font-bold text-primary-200/80 bg-white/10 px-2 py-0.5 rounded-full inline-block">{supir?.kode}</p>
        </div>
        <CardBody className="p-5">
          <Link
            href="/supir/inspeksi/baru"
            className="flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-primary-700 to-primary-600 px-5 py-4 text-white shadow-md shadow-primary-700/10 hover:shadow-lg hover:shadow-primary-700/20 active:scale-[0.98] transition-all group"
          >
            <span className="flex items-center gap-3.5">
              <div className="bg-white/15 p-2 rounded-lg shrink-0">
                <ClipboardPlus className="size-5" />
              </div>
              <span className="text-left">
                <span className="block text-sm font-black tracking-wide">Mulai Inspeksi Baru</span>
                <span className="block text-[11px] font-bold text-primary-100/90 mt-0.5">
                  31 parameter uji keselamatan jalan
                </span>
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </CardBody>
      </Card>

      {/* Peringatan bus ditahan */}
      {bus?.status === 'DITAHAN' && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600" />
          <p className="text-sm text-red-800">
            Bus Anda (<strong className="font-mono">{bus.nomorPolisi}</strong>) sedang{' '}
            <strong>ditahan</strong> karena dinyatakan tidak layak jalan. Bus dapat dioperasikan
            kembali setelah perbaikan selesai diverifikasi petugas.
          </p>
        </div>
      )}

      {/* Peringatan SIM */}
      {sisaSim !== null && sisaSim <= 30 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800">
            {sisaSim <= 0 ? (
              <>
                <strong>SIM Anda telah kedaluwarsa.</strong> Anda tidak diijinkan berkendara —
                segera urus perpanjangan.
              </>
            ) : (
              <>
                Masa berlaku SIM Anda tinggal <strong>{sisaSim} hari</strong> (s.d.{' '}
                {formatTanggal(supir!.masaBerlakuSIM)}). Segera urus perpanjangan.
              </>
            )}
          </p>
        </div>
      )}

      {/* Bus yang ditugaskan */}
      <Card className="shadow-sm border border-slate-200/50">
        <CardHeader title="Bus yang Ditugaskan" />
        <CardBody className="p-5 pt-1">
          {bus ? (
            <div className="flex items-center gap-4 bg-slate-50/50 p-3.5 rounded-xl border border-slate-200/30">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary-100 text-primary-800 border border-primary-200/30 shadow-inner">
                <Bus className="size-6" />
              </span>
              <div>
                <p className="font-mono text-base font-extrabold text-slate-900 tracking-wide leading-none">{bus.nomorPolisi}</p>
                <p className="text-xs text-slate-500 font-bold mt-2">
                  {bus.namaPO} · {bus.merk} {bus.model}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 font-semibold py-2">
              Belum ada bus yang ditugaskan — hubungi petugas administrator.
            </p>
          )}
        </CardBody>
      </Card>

      {/* Riwayat singkat */}
      <Card className="shadow-sm border border-slate-200/50">
        <CardHeader
          title="Inspeksi Terakhir Saya"
          action={
            <Link href="/supir/riwayat" className="text-xs font-bold text-primary-700 hover:text-primary-800 hover:underline">
              Lihat semua
            </Link>
          }
        />
        {!riwayat || riwayat.rows.length === 0 ? (
          <EmptyState
            title="Belum ada inspeksi"
            description="Hasil ramp check yang Anda kirim akan tampil di sini."
          />
        ) : (
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {riwayat.rows.map((row) => (
              <Link
                key={row.id}
                href={`/supir/inspeksi/${row.id}`}
                className="flex items-center justify-between gap-3 px-5 py-4 transition-all hover:bg-slate-50/70 active:bg-slate-100/60 group"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-primary-700 group-hover:text-primary-950 transition-colors">{row.nomor}</p>
                  <p className="mt-1 truncate text-xs text-slate-500 font-bold">
                    {row.kendaraan.nomorPolisi} · {formatWaktu(row.waktuSubmit)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="tnum text-xs font-extrabold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/40 font-mono">{row.skorPersen}%</span>
                  <StatusBadge status={row.statusFinal} />
                  <ChevronRight className="size-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Status SIM ringkas */}
      {supir && (
        <Card>
          <CardHeader title="SIM Saya" />
          <CardBody className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-semibold text-slate-800">{supir.nomorSIM}</p>
              <p className="text-xs text-slate-500">
                {supir.tipeSIM} · berlaku s.d. {formatTanggal(supir.masaBerlakuSIM)}
              </p>
            </div>
            <DokumenBadge
              status={sisaSim !== null && sisaSim <= 0 ? 'KEDALUWARSA' : sisaSim !== null && sisaSim <= 30 ? 'SEGERA_HABIS' : 'AKTIF'}
            />
          </CardBody>
        </Card>
      )}
    </div>
  );
}
