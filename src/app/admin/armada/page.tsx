'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useHapusKendaraan, useKendaraanList, useMe } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import type { KendaraanDto } from '@/lib/types';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge, DokumenBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormKendaraanDialog } from '@/components/armada/form-kendaraan-dialog';
import { useToast } from '@/components/ui/toast';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

function statusStuk(k: KendaraanDto): 'AKTIF' | 'SEGERA_HABIS' | 'KEDALUWARSA' | 'BELUM_DIISI' {
  const stuk = k.dokumen.find((d) => d.jenis === 'STUK');
  if (!stuk?.berlakuSampai) return 'BELUM_DIISI';
  const sisa = Math.ceil((new Date(stuk.berlakuSampai).getTime() - Date.now()) / MS_PER_HARI);
  if (sisa <= 0) return 'KEDALUWARSA';
  if (sisa <= 30) return 'SEGERA_HABIS';
  return 'AKTIF';
}

export default function ManajemenArmadaPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [tahun, setTahun] = useState('');
  const { data, isLoading, isError, refetch } = useKendaraanList({
    q: q || undefined,
    status: status || undefined,
    tahun: tahun || undefined,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [dipilih, setDipilih] = useState<KendaraanDto | null>(null);
  const [hapusTarget, setHapusTarget] = useState<KendaraanDto | null>(null);
  const hapus = useHapusKendaraan();
  const { toast } = useToast();
  const { data: me } = useMe();
  const bolehHapus = me?.role === 'ADMIN'; // hapus permanen khusus supervisor

  const daftarTahun = useMemo(() => {
    const set = new Set((data ?? []).map((k) => k.tahun));
    return Array.from(set).sort((a, b) => b - a);
  }, [data]);

  const konfirmasiHapus = () => {
    if (!hapusTarget) return;
    hapus.mutate(hapusTarget.id, {
      onSuccess: () => {
        toast('sukses', `Armada ${hapusTarget.nomorPolisi} dihapus`);
        setHapusTarget(null);
      },
      onError: (err) => {
        toast('gagal', err instanceof ApiFetchError ? err.message : 'Gagal menghapus armada');
        setHapusTarget(null);
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Manajemen Armada"
        description="Daftar bus terdaftar beserta status dokumen kelaikannya"
        action={
          <Button
            onClick={() => {
              setDipilih(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> Tambah Armada
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          <div className="relative min-w-52 grow sm:grow-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari plat / PO / merk…"
              className="pl-9"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-36">
            <option value="">Semua Status</option>
            <option value="AKTIF">Aktif</option>
            <option value="NONAKTIF">Nonaktif</option>
            <option value="DITAHAN">Ditahan</option>
          </Select>
          <Select value={tahun} onChange={(e) => setTahun(e.target.value)} className="w-36">
            <option value="">Semua Tahun</option>
            {daftarTahun.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>

        {isLoading ? (
          <TabelSkeleton />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            title="Belum ada armada"
            description="Daftarkan bus pertama untuk mulai melakukan inspeksi."
          />
        ) : (
          <>
            {/* Layar kecil: kartu */}
            <div className="divide-y divide-slate-100 md:hidden">
              {data.map((k) => (
                <div key={k.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
                  <Link href={`/admin/armada/${k.id}`} className="min-w-0">
                    <p className="font-mono text-sm font-bold text-slate-900">{k.nomorPolisi}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {k.namaPO} · {k.merk} {k.model} ({k.tahun})
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">STUK</span>
                      <DokumenBadge status={statusStuk(k)} />
                      <Badge tone={k.status === 'AKTIF' ? 'green' : k.status === 'DITAHAN' ? 'red' : 'slate'}>
                        {k.status === 'AKTIF' ? 'Armada Aktif' : k.status === 'DITAHAN' ? 'Ditahan' : 'Nonaktif'}
                      </Badge>
                    </div>
                  </Link>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${k.nomorPolisi}`}
                      onClick={() => {
                        setDipilih(k);
                        setFormOpen(true);
                      }}
                      className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
                    >
                      <Pencil className="size-4" />
                    </button>
                    {bolehHapus && (
                      <button
                        type="button"
                        aria-label={`Hapus ${k.nomorPolisi}`}
                        onClick={() => setHapusTarget(k)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Layar lebar: tabel */}
            <div className="hidden overflow-x-auto md:block">
            <Table>
              <THead>
                <Th>Kode</Th>
                <Th>Nomor Polisi</Th>
                <Th>PO / Merk</Th>
                <Th className="text-right">Tahun</Th>
                <Th>Jenis</Th>
                <Th>STUK / KIR</Th>
                <Th>Supir Aktif</Th>
                <Th>Status</Th>
                <Th className="text-right">Aksi</Th>
              </THead>
              <TBody>
                {data.map((k) => (
                  <Tr key={k.id}>
                    <Td>
                      <Link
                        href={`/admin/armada/${k.id}`}
                        className="font-mono text-xs font-semibold text-primary-700 hover:underline"
                      >
                        {k.kode}
                      </Link>
                    </Td>
                    <Td className="whitespace-nowrap font-mono text-xs font-semibold">{k.nomorPolisi}</Td>
                    <Td>
                      <span className="text-xs font-medium">{k.namaPO}</span>
                      <span className="block text-xs text-slate-400">
                        {k.merk} {k.model}
                      </span>
                    </Td>
                    <Td className="tnum text-right text-xs">{k.tahun}</Td>
                    <Td className="text-xs">{k.jenisAngkutan === 'PARIWISATA' ? 'Pariwisata' : k.jenisAngkutan}</Td>
                    <Td>
                      <DokumenBadge status={statusStuk(k)} />
                    </Td>
                    <Td className="text-xs">
                      {k.supirAktif && k.supirAktif.length > 0
                        ? k.supirAktif.map((s) => s.user.nama).join(', ')
                        : <span className="text-slate-400">—</span>}
                    </Td>
                    <Td>
                      <Badge tone={k.status === 'AKTIF' ? 'green' : k.status === 'DITAHAN' ? 'red' : 'slate'}>
                        {k.status === 'AKTIF' ? 'Aktif' : k.status === 'DITAHAN' ? 'Ditahan' : 'Nonaktif'}
                      </Badge>
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${k.nomorPolisi}`}
                          onClick={() => {
                            setDipilih(k);
                            setFormOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
                        >
                          <Pencil className="size-4" />
                        </button>
                        {bolehHapus && (
                          <button
                            type="button"
                            aria-label={`Hapus ${k.nomorPolisi}`}
                            onClick={() => setHapusTarget(k)}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
            </div>
          </>
        )}
      </Card>

      <FormKendaraanDialog open={formOpen} onClose={() => setFormOpen(false)} kendaraan={dipilih} />

      <ConfirmDialog
        open={!!hapusTarget}
        onClose={() => setHapusTarget(null)}
        onConfirm={konfirmasiHapus}
        loading={hapus.isPending}
        title="Hapus Armada?"
        confirmLabel="Ya, hapus"
        message={
          <>
            Armada <strong>{hapusTarget?.nomorPolisi}</strong> ({hapusTarget?.namaPO}) akan dihapus
            permanen. Armada yang sudah memiliki riwayat inspeksi tidak dapat dihapus — nonaktifkan
            saja statusnya.
          </>
        }
      />
    </>
  );
}
