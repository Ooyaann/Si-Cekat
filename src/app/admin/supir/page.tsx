'use client';

import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useHapusSupir, useSupirList, useMe } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import type { SupirDto } from '@/lib/types';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge, DokumenBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormSupirDialog } from '@/components/supir/form-supir-dialog';
import { useToast } from '@/components/ui/toast';
import { formatTanggal } from '@/lib/format';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

function statusSim(masaBerlaku: string): 'AKTIF' | 'SEGERA_HABIS' | 'KEDALUWARSA' {
  const sisa = Math.ceil((new Date(masaBerlaku).getTime() - Date.now()) / MS_PER_HARI);
  if (sisa <= 0) return 'KEDALUWARSA';
  if (sisa <= 30) return 'SEGERA_HABIS';
  return 'AKTIF';
}

export default function ManajemenSupirPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const { data, isLoading, isError, refetch } = useSupirList({
    q: q || undefined,
    status: status || undefined,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [dipilih, setDipilih] = useState<SupirDto | null>(null);
  const [hapusTarget, setHapusTarget] = useState<SupirDto | null>(null);
  const hapus = useHapusSupir();
  const { toast } = useToast();
  const { data: me } = useMe();
  const bolehHapus = me?.role === 'ADMIN'; // hapus permanen khusus supervisor

  const konfirmasiHapus = () => {
    if (!hapusTarget) return;
    hapus.mutate(hapusTarget.id, {
      onSuccess: () => {
        toast('sukses', `Supir ${hapusTarget.user.nama} dihapus`);
        setHapusTarget(null);
      },
      onError: (err) => {
        toast('gagal', err instanceof ApiFetchError ? err.message : 'Gagal menghapus supir');
        setHapusTarget(null);
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Manajemen Supir"
        description="Data pengemudi, masa berlaku SIM, dan penugasan bus"
        action={
          <Button
            onClick={() => {
              setDipilih(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> Tambah Supir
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
              placeholder="Cari nama / ID / nomor SIM…"
              className="pl-9"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-36">
            <option value="">Semua Status</option>
            <option value="AKTIF">Aktif</option>
            <option value="NONAKTIF">Nonaktif</option>
          </Select>
        </div>

        {isLoading ? (
          <TabelSkeleton />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState title="Belum ada supir" description="Daftarkan pengemudi untuk memberi akses inspeksi." />
        ) : (
          <>
            {/* Layar kecil: kartu */}
            <div className="divide-y divide-slate-100 md:hidden">
              {data.map((s) => (
                <div key={s.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{s.user.nama}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      {s.kode} · SIM {s.nomorSIM}
                    </p>
                    <p className="text-xs text-slate-500">
                      {s.kendaraanAktif ? `Bus: ${s.kendaraanAktif.nomorPolisi}` : 'Belum ditugaskan'} ·{' '}
                      {s._count?.inspeksi ?? 0} inspeksi
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <DokumenBadge status={statusSim(s.masaBerlakuSIM)} />
                      <Badge tone={s.status === 'AKTIF' ? 'green' : 'slate'}>
                        {s.status === 'AKTIF' ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${s.user.nama}`}
                      onClick={() => {
                        setDipilih(s);
                        setFormOpen(true);
                      }}
                      className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
                    >
                      <Pencil className="size-4" />
                    </button>
                    {bolehHapus && (
                      <button
                        type="button"
                        aria-label={`Hapus ${s.user.nama}`}
                        onClick={() => setHapusTarget(s)}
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
                <Th>ID</Th>
                <Th>Nama</Th>
                <Th>SIM</Th>
                <Th>Masa Berlaku SIM</Th>
                <Th>Bus Ditugaskan</Th>
                <Th className="text-right">Inspeksi</Th>
                <Th>Status</Th>
                <Th className="text-right">Aksi</Th>
              </THead>
              <TBody>
                {data.map((s) => (
                  <Tr key={s.id}>
                    <Td className="font-mono text-xs font-semibold">{s.kode}</Td>
                    <Td>
                      <span className="text-xs font-medium">{s.user.nama}</span>
                      {s.telepon && <span className="block text-xs text-slate-400">{s.telepon}</span>}
                    </Td>
                    <Td>
                      <span className="font-mono text-xs">{s.nomorSIM}</span>
                      <span className="block text-xs text-slate-400">{s.tipeSIM}</span>
                    </Td>
                    <Td>
                      <DokumenBadge status={statusSim(s.masaBerlakuSIM)} />
                      <span className="tnum block pt-0.5 text-[11px] text-slate-500">
                        s.d. {formatTanggal(s.masaBerlakuSIM)}
                      </span>
                    </Td>
                    <Td className="text-xs">
                      {s.kendaraanAktif ? (
                        <span className="font-mono font-semibold">{s.kendaraanAktif.nomorPolisi}</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </Td>
                    <Td className="tnum text-right text-xs">{s._count?.inspeksi ?? 0}</Td>
                    <Td>
                      <Badge tone={s.status === 'AKTIF' ? 'green' : 'slate'}>
                        {s.status === 'AKTIF' ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${s.user.nama}`}
                          onClick={() => {
                            setDipilih(s);
                            setFormOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
                        >
                          <Pencil className="size-4" />
                        </button>
                        {bolehHapus && (
                          <button
                            type="button"
                            aria-label={`Hapus ${s.user.nama}`}
                            onClick={() => setHapusTarget(s)}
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

      <FormSupirDialog open={formOpen} onClose={() => setFormOpen(false)} supir={dipilih} />

      <ConfirmDialog
        open={!!hapusTarget}
        onClose={() => setHapusTarget(null)}
        onConfirm={konfirmasiHapus}
        loading={hapus.isPending}
        title="Hapus Supir?"
        confirmLabel="Ya, hapus"
        message={
          <>
            Akun supir <strong>{hapusTarget?.user.nama}</strong> ({hapusTarget?.kode}) akan dihapus
            permanen. Supir yang sudah memiliki riwayat inspeksi tidak dapat dihapus — nonaktifkan
            saja akunnya.
          </>
        }
      />
    </>
  );
}
