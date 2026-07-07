'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pencil } from 'lucide-react';
import { useKendaraanDetail } from '@/hooks/queries';
import type { KendaraanDto, StatusInspeksi } from '@/lib/types';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge, DokumenBadge, StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { FormKendaraanDialog } from '@/components/armada/form-kendaraan-dialog';
import { LABEL_JENIS_DOKUMEN, formatTanggal } from '@/lib/format';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

interface InspeksiRingkas {
  id: string;
  nomor: string;
  tanggal: string;
  statusFinal: StatusInspeksi;
  skorPersen: number;
  supir: { kode: string; user: { nama: string } };
}

interface PerbaikanRingkas {
  id: string;
  deskripsi: string;
  status: 'MENUNGGU' | 'SELESAI';
  itemKode: string | null;
  createdAt: string;
  tanggalSelesai: string | null;
}

export default function DetailArmadaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, isError, refetch } = useKendaraanDetail(id);
  const [editOpen, setEditOpen] = useState(false);

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const kendaraan = data as unknown as KendaraanDto & {
    inspeksi: InspeksiRingkas[];
    perbaikan: PerbaikanRingkas[];
  };

  return (
    <>
      <Link
        href="/admin/armada"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="size-4" /> Kembali ke daftar armada
      </Link>

      <PageHeader
        title={`${kendaraan.nomorPolisi}`}
        description={`${kendaraan.kode} · ${kendaraan.namaPO} · ${kendaraan.merk} ${kendaraan.model} (${kendaraan.tahun})`}
        action={
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" /> Edit Data
          </Button>
        }
      />

      <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Informasi Armada" />
            <CardBody className="py-2">
              <dl className="divide-y divide-slate-100 text-sm">
                <div className="flex justify-between py-1.5">
                  <dt className="text-slate-500">Jenis Angkutan</dt>
                  <dd className="font-medium">
                    {kendaraan.jenisAngkutan === 'PARIWISATA' ? 'Pariwisata' : kendaraan.jenisAngkutan}
                  </dd>
                </div>
                <div className="flex justify-between py-1.5">
                  <dt className="text-slate-500">Trayek</dt>
                  <dd className="font-medium">{kendaraan.trayek ?? '—'}</dd>
                </div>
                <div className="flex justify-between py-1.5">
                  <dt className="text-slate-500">Kapasitas</dt>
                  <dd className="tnum font-medium">{kendaraan.kapasitas} kursi</dd>
                </div>
                <div className="flex justify-between py-1.5">
                  <dt className="text-slate-500">Lokasi Pool</dt>
                  <dd className="font-medium">{kendaraan.lokasiPool ?? '—'}</dd>
                </div>
                <div className="flex justify-between py-1.5">
                  <dt className="text-slate-500">Status</dt>
                  <dd>
                    <Badge
                      tone={
                        kendaraan.status === 'AKTIF' ? 'green' : kendaraan.status === 'DITAHAN' ? 'red' : 'slate'
                      }
                    >
                      {kendaraan.status === 'AKTIF'
                        ? 'Aktif'
                        : kendaraan.status === 'DITAHAN'
                          ? 'Ditahan'
                          : 'Nonaktif'}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between py-1.5">
                  <dt className="text-slate-500">Supir Aktif</dt>
                  <dd className="font-medium">
                    {kendaraan.supirAktif && kendaraan.supirAktif.length > 0
                      ? kendaraan.supirAktif.map((s) => s.user.nama).join(', ')
                      : '—'}
                  </dd>
                </div>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Dokumen Kendaraan" description="Masa berlaku dokumen kelaikan" />
            <div className="divide-y divide-slate-100">
              {kendaraan.dokumen.map((dok) => {
                const sisa = dok.berlakuSampai
                  ? Math.ceil((new Date(dok.berlakuSampai).getTime() - Date.now()) / MS_PER_HARI)
                  : null;
                const status =
                  sisa === null
                    ? 'BELUM_DIISI'
                    : sisa <= 0
                      ? 'KEDALUWARSA'
                      : sisa <= 30
                        ? 'SEGERA_HABIS'
                        : 'AKTIF';
                return (
                  <div key={dok.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{LABEL_JENIS_DOKUMEN[dok.jenis]}</p>
                      <p className="font-mono text-[11px] text-slate-400">{dok.nomor ?? 'Nomor belum diisi'}</p>
                    </div>
                    <div className="text-right">
                      <DokumenBadge status={status} />
                      <p className="tnum mt-0.5 text-[11px] text-slate-500">
                        {dok.berlakuSampai ? `s.d. ${formatTanggal(dok.berlakuSampai)}` : '—'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card>
          <CardHeader title="Riwayat Inspeksi Terakhir" />
          {kendaraan.inspeksi.length === 0 ? (
            <EmptyState title="Belum pernah diinspeksi" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <THead>
                  <Th>Nomor</Th>
                  <Th>Tanggal</Th>
                  <Th>Supir</Th>
                  <Th className="text-right">Skor</Th>
                  <Th>Status</Th>
                </THead>
                <TBody>
                  {kendaraan.inspeksi.map((ins) => (
                    <Tr key={ins.id}>
                      <Td>
                        <Link
                          href={`/admin/inspeksi/${ins.id}`}
                          className="font-mono text-xs font-semibold text-primary-700 hover:underline"
                        >
                          {ins.nomor}
                        </Link>
                      </Td>
                      <Td className="text-xs">{formatTanggal(ins.tanggal)}</Td>
                      <Td className="text-xs">{ins.supir.user.nama}</Td>
                      <Td className="tnum text-right font-semibold">{ins.skorPersen}%</Td>
                      <Td>
                        <StatusBadge status={ins.statusFinal} />
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Log Perbaikan Terakhir" />
          {kendaraan.perbaikan.length === 0 ? (
            <EmptyState title="Belum ada catatan perbaikan" />
          ) : (
            <div className="divide-y divide-slate-100">
              {kendaraan.perbaikan.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-sm text-slate-800">{p.deskripsi}</p>
                    <p className="text-[11px] text-slate-400">
                      {p.itemKode && <span className="font-mono">{p.itemKode} · </span>}
                      dicatat {formatTanggal(p.createdAt)}
                      {p.tanggalSelesai && ` · selesai ${formatTanggal(p.tanggalSelesai)}`}
                    </p>
                  </div>
                  <Badge tone={p.status === 'SELESAI' ? 'green' : 'amber'}>
                    {p.status === 'SELESAI' ? 'Selesai' : 'Menunggu'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <FormKendaraanDialog open={editOpen} onClose={() => setEditOpen(false)} kendaraan={kendaraan} />
    </>
  );
}
