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
      <Card className="overflow-hidden">
        <div className="bg-primary-950 p-5 text-white">
          <p className="text-xs text-primary-300">Selamat bertugas,</p>
          <h1 className="text-lg font-bold">{me?.nama}</h1>
          <p className="mt-0.5 font-mono text-xs text-primary-300">{supir?.kode}</p>
        </div>
        <CardBody>
          <Link
            href="/supir/inspeksi/baru"
            className="flex items-center justify-between gap-3 rounded-xl bg-primary-700 px-4 py-3.5 text-white transition-colors hover:bg-primary-800"
          >
            <span className="flex items-center gap-3">
              <ClipboardPlus className="size-5" />
              <span>
                <span className="block text-sm font-bold">Mulai Inspeksi Baru</span>
                <span className="block text-xs text-primary-200">
                  31 parameter uji — sebelum armada berangkat
                </span>
              </span>
            </span>
            <ChevronRight className="size-5" />
          </Link>
        </CardBody>
      </Card>

      {/* Peringatan SIM */}
      {sisaSim !== null && sisaSim <= 30 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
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
      <Card>
        <CardHeader title="Bus yang Ditugaskan" />
        <CardBody>
          {bus ? (
            <div className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary-100 text-primary-800">
                <Bus className="size-6" />
              </span>
              <div>
                <p className="font-mono text-base font-bold text-slate-900">{bus.nomorPolisi}</p>
                <p className="text-sm text-slate-500">
                  {bus.namaPO} · {bus.merk} {bus.model}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Belum ada bus yang ditugaskan — hubungi petugas administrator.
            </p>
          )}
        </CardBody>
      </Card>

      {/* Riwayat singkat */}
      <Card>
        <CardHeader
          title="Inspeksi Terakhir Saya"
          action={
            <Link href="/supir/riwayat" className="text-xs font-semibold text-primary-700 hover:underline">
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
          <div className="divide-y divide-slate-100">
            {riwayat.rows.map((row) => (
              <Link
                key={row.id}
                href={`/supir/inspeksi/${row.id}`}
                className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-primary-700">{row.nomor}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {row.kendaraan.nomorPolisi} · {formatWaktu(row.waktuSubmit)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tnum text-sm font-bold text-slate-700">{row.skorPersen}%</span>
                  <StatusBadge status={row.statusFinal} />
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
