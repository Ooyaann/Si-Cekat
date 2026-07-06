'use client';

/* eslint-disable @next/next/no-img-element */
import { CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { useInspeksiDetail } from '@/hooks/queries';
import { SEKSI_UJI } from '@/lib/inspeksi/form-items';
import type { InspeksiDetailDto, InspeksiItemDto } from '@/lib/types';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { StatusBadge, Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/ui/states';
import { DetailSkeleton } from '@/components/ui/skeleton';
import {
  LABEL_SANKSI,
  LABEL_LOKASI_TIPE,
  LABEL_JENIS_ANGKUTAN,
  formatDurasi,
  formatTanggalLengkap,
  formatWaktu,
} from '@/lib/format';
import { cn } from '@/lib/cn';

function BarisInfo({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value}</dd>
    </div>
  );
}

function SelIsian({ item }: { item: InspeksiItemDto | undefined }) {
  if (!item) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
        <MinusCircle className="size-3.5" /> Tidak diisi
      </span>
    );
  }
  if (item.ok) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
        <CheckCircle2 className="size-3.5" /> Baik
      </span>
    );
  }
  const sisi: string[] = [];
  if (item.detailKanan === false) sisi.push('Kanan');
  if (item.detailKiri === false) sisi.push('Kiri');
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
      <XCircle className="size-3.5" />
      Bermasalah{sisi.length > 0 && ` (${sisi.join(' & ')})`}
    </span>
  );
}

/** Detail lengkap satu inspeksi: identitas, hasil, 31 item, tanda tangan. */
export function DetailInspeksi({ id, aksi }: { id: string; aksi?: (data: InspeksiDetailDto) => React.ReactNode }) {
  const { data, isLoading, isError, refetch } = useInspeksiDetail(id);

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const itemByKode = new Map(data.items.map((item) => [item.itemKode, item]));
  const itemBermasalah = data.items.filter((item) => !item.ok);

  return (
    <div className="space-y-4">
      {/* Ringkasan hasil */}
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-lg font-bold tracking-tight text-slate-900">{data.nomor}</h1>
              <StatusBadge status={data.statusFinal} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{formatTanggalLengkap(data.tanggal)}</p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              {LABEL_SANKSI[data.sanksi] ?? data.sanksi}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Skor Kepatuhan</p>
              <p
                className={cn(
                  'tnum text-3xl font-bold',
                  data.statusFinal === 'LAYAK'
                    ? 'text-green-700'
                    : data.statusFinal === 'PERINGATAN'
                      ? 'text-amber-600'
                      : 'text-red-700',
                )}
              >
                {data.skorPersen}%
              </p>
            </div>
            {aksi?.(data)}
          </div>
        </CardBody>
      </Card>

      {/* Identitas & konteks */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Kendaraan" />
          <CardBody className="py-2">
            <dl className="divide-y divide-slate-100">
              <BarisInfo
                label="Nomor Polisi"
                value={<span className="font-mono font-semibold">{data.kendaraan.nomorPolisi}</span>}
              />
              <BarisInfo label="Perusahaan Otobus" value={data.kendaraan.namaPO} />
              <BarisInfo
                label="Merk / Model"
                value={`${data.kendaraan.merk} ${data.kendaraan.model} (${data.kendaraan.tahun})`}
              />
              <BarisInfo
                label="Jenis / Trayek"
                value={`${LABEL_JENIS_ANGKUTAN[data.snapshotJenisAngkutan]}${data.snapshotTrayek ? ` — ${data.snapshotTrayek}` : ''}`}
              />
              <BarisInfo label="Kapasitas" value={`${data.kendaraan.kapasitas} kursi`} />
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Pelaksanaan" />
          <CardBody className="py-2">
            <dl className="divide-y divide-slate-100">
              <BarisInfo
                label="Supir"
                value={`${data.supir.user.nama} (${data.supir.kode})`}
              />
              <BarisInfo
                label="SIM"
                value={
                  <span>
                    <span className="font-mono">{data.supir.nomorSIM}</span> · {data.supir.tipeSIM}
                  </span>
                }
              />
              <BarisInfo
                label="Lokasi"
                value={`${LABEL_LOKASI_TIPE[data.lokasiTipe]} — ${data.lokasiNama}`}
              />
              <BarisInfo label="Waktu Kirim" value={formatWaktu(data.waktuSubmit)} />
              <BarisInfo label="Durasi Pengisian" value={formatDurasi(data.durasiDetik)} />
            </dl>
          </CardBody>
        </Card>
      </div>

      {/* Item bermasalah (ditampilkan menonjol bila ada) */}
      {itemBermasalah.length > 0 && (
        <Card className="border-red-200">
          <CardHeader
            title={`Item Bermasalah (${itemBermasalah.length})`}
            description="Parameter yang gagal pada inspeksi ini"
          />
          <CardBody className="flex flex-wrap gap-2">
            {itemBermasalah.map((item) => {
              const master = SEKSI_UJI.flatMap((s) => s.kelompok.flatMap((k) => k.items)).find(
                (m) => m.kode === item.itemKode,
              );
              return (
                <Badge key={item.itemKode} tone="red">
                  <span className="font-mono">{item.itemKode}</span>
                  {master ? ` · ${master.label}` : ''}
                </Badge>
              );
            })}
          </CardBody>
        </Card>
      )}

      {/* Hasil 31 parameter per seksi */}
      {SEKSI_UJI.map((seksi) => (
        <Card key={seksi.kode}>
          <CardHeader title={`Seksi ${seksi.kode} — ${seksi.judul}`} description={seksi.deskripsi} />
          <div className="divide-y divide-slate-100">
            {seksi.kelompok.map((kelompok) => (
              <div key={kelompok.kode}>
                {seksi.kelompok.length > 1 && (
                  <p className="bg-slate-50 px-5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {kelompok.kode}. {kelompok.judul}
                  </p>
                )}
                {kelompok.items.map((master) => {
                  const isian = itemByKode.get(master.kode);
                  return (
                    <div
                      key={master.kode}
                      className="flex items-center justify-between gap-3 px-5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-slate-800">{master.label}</p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {master.kode}
                          {isian?.keterangan ? ` · ${isian.keterangan}` : ''}
                        </p>
                      </div>
                      <SelIsian item={isian} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </Card>
      ))}

      {/* Tindak lanjut perbaikan */}
      {data.perbaikan.length > 0 && (
        <Card>
          <CardHeader title="Tindak Lanjut Perbaikan" />
          <div className="divide-y divide-slate-100">
            {data.perbaikan.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="text-sm text-slate-800">{p.deskripsi}</p>
                  {p.itemKode && <p className="font-mono text-[11px] text-slate-400">{p.itemKode}</p>}
                </div>
                <Badge tone={p.status === 'SELESAI' ? 'green' : 'amber'}>
                  {p.status === 'SELESAI' ? 'Selesai' : 'Menunggu'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Catatan & tanda tangan */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Catatan Supir" />
          <CardBody>
            <p className="whitespace-pre-wrap text-sm text-slate-700">
              {data.catatan || <span className="text-slate-400">Tidak ada catatan.</span>}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader
            title="Tanda Tangan Pengemudi"
            description="Pernyataan kebenaran pengisian oleh supir"
          />
          <CardBody>
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50">
              <img src={data.tandaTangan} alt={`Tanda tangan ${data.supir.user.nama}`} className="max-h-28" />
            </div>
            <p className="mt-2 text-center text-xs font-semibold text-slate-600">{data.supir.user.nama}</p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
