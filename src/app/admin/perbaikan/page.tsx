'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import {
  useHapusPerbaikan,
  useKendaraanList,
  useSimpanPerbaikan,
  usePerbaikanList,
} from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import { SEMUA_ITEM } from '@/lib/inspeksi/form-items';
import type { PerbaikanDto } from '@/lib/types';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { formatTanggal } from '@/lib/format';
import { cn } from '@/lib/cn';

export default function LogPerbaikanPage() {
  const [tab, setTab] = useState<'' | 'MENUNGGU' | 'SELESAI'>('');
  const { data, isLoading, isError, refetch } = usePerbaikanList(tab || undefined);

  const [formOpen, setFormOpen] = useState(false);
  const [hapusTarget, setHapusTarget] = useState<PerbaikanDto | null>(null);
  const simpan = useSimpanPerbaikan();
  const hapus = useHapusPerbaikan();
  const { toast } = useToast();

  const tandaiSelesai = (p: PerbaikanDto) => {
    simpan.mutate(
      { id: p.id, data: { status: 'SELESAI' } },
      {
        onSuccess: () => toast('sukses', 'Perbaikan ditandai selesai'),
        onError: (err) =>
          toast('gagal', err instanceof ApiFetchError ? err.message : 'Gagal memperbarui'),
      },
    );
  };

  const konfirmasiHapus = () => {
    if (!hapusTarget) return;
    hapus.mutate(hapusTarget.id, {
      onSuccess: () => {
        toast('sukses', 'Log perbaikan dihapus');
        setHapusTarget(null);
      },
      onError: () => {
        toast('gagal', 'Gagal menghapus log');
        setHapusTarget(null);
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Log Perbaikan"
        description="Tindak lanjut perbaikan armada pasca-inspeksi bermasalah"
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="size-4" /> Catat Perbaikan
          </Button>
        }
      />

      <Card>
        <div className="flex items-center gap-1 border-b border-slate-200 p-3">
          {(
            [
              ['', 'Semua'],
              ['MENUNGGU', 'Menunggu'],
              ['SELESAI', 'Selesai'],
            ] as const
          ).map(([nilai, label]) => (
            <button
              key={nilai}
              type="button"
              onClick={() => setTab(nilai)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
                tab === nilai ? 'bg-primary-700 text-white' : 'text-slate-500 hover:bg-slate-100',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <TabelSkeleton />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            title="Belum ada log perbaikan"
            description="Catat tindakan perbaikan untuk armada berstatus peringatan atau tidak layak."
          />
        ) : (
          <>
          {/* Layar kecil: kartu */}
          <div className="divide-y divide-slate-100 md:hidden">
            {data.map((p) => (
              <div key={p.id} className="px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{p.deskripsi}</p>
                  <Badge tone={p.status === 'SELESAI' ? 'green' : 'amber'}>
                    {p.status === 'SELESAI' ? 'Selesai' : 'Menunggu'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  <span className="font-mono font-semibold">{p.kendaraan.nomorPolisi}</span> · {p.kendaraan.namaPO}
                  {p.itemKode && <span className="font-mono"> · {p.itemKode}</span>}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-[11px] text-slate-400">
                    dicatat {formatTanggal(p.createdAt)}
                    {p.tanggalSelesai && ` · selesai ${formatTanggal(p.tanggalSelesai)}`}
                  </p>
                  <div className="flex gap-1">
                    {p.status === 'MENUNGGU' && (
                      <button
                        type="button"
                        aria-label="Tandai selesai"
                        onClick={() => tandaiSelesai(p)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-green-50 hover:text-green-700"
                      >
                        <CheckCircle2 className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label="Hapus log"
                      onClick={() => setHapusTarget(p)}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Layar lebar: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <THead>
                <Th>Armada</Th>
                <Th>Perbaikan</Th>
                <Th>Rujukan Inspeksi</Th>
                <Th>Dicatat</Th>
                <Th>Status</Th>
                <Th className="text-right">Aksi</Th>
              </THead>
              <TBody>
                {data.map((p) => (
                  <Tr key={p.id}>
                    <Td>
                      <span className="font-mono text-xs font-semibold">{p.kendaraan.nomorPolisi}</span>
                      <span className="block text-xs text-slate-400">{p.kendaraan.namaPO}</span>
                    </Td>
                    <Td>
                      <span className="text-xs font-medium">{p.deskripsi}</span>
                      {p.itemKode && (
                        <span className="block font-mono text-[11px] text-slate-400">{p.itemKode}</span>
                      )}
                    </Td>
                    <Td>
                      {p.inspeksi ? (
                        <Link
                          href={`/admin/inspeksi/${p.inspeksi.id}`}
                          className="font-mono text-xs font-semibold text-primary-700 hover:underline"
                        >
                          {p.inspeksi.nomor}
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </Td>
                    <Td className="text-xs">
                      {formatTanggal(p.createdAt)}
                      {p.tanggalSelesai && (
                        <span className="block text-[11px] text-slate-400">
                          selesai {formatTanggal(p.tanggalSelesai)}
                        </span>
                      )}
                    </Td>
                    <Td>
                      <Badge tone={p.status === 'SELESAI' ? 'green' : 'amber'}>
                        {p.status === 'SELESAI' ? 'Selesai' : 'Menunggu'}
                      </Badge>
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        {p.status === 'MENUNGGU' && (
                          <button
                            type="button"
                            aria-label="Tandai selesai"
                            title="Tandai selesai"
                            onClick={() => tandaiSelesai(p)}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-green-50 hover:text-green-700"
                          >
                            <CheckCircle2 className="size-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Hapus log"
                          onClick={() => setHapusTarget(p)}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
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

      <FormPerbaikanDialog open={formOpen} onClose={() => setFormOpen(false)} />

      <ConfirmDialog
        open={!!hapusTarget}
        onClose={() => setHapusTarget(null)}
        onConfirm={konfirmasiHapus}
        loading={hapus.isPending}
        title="Hapus Log Perbaikan?"
        confirmLabel="Ya, hapus"
        message={<>Catatan perbaikan “{hapusTarget?.deskripsi}” akan dihapus permanen.</>}
      />
    </>
  );
}

function FormPerbaikanDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [kendaraanId, setKendaraanId] = useState('');
  const [itemKode, setItemKode] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [catatan, setCatatan] = useState('');
  const [error, setError] = useState('');

  const { data: kendaraanList } = useKendaraanList({});
  const simpan = useSimpanPerbaikan();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setKendaraanId('');
      setItemKode('');
      setDeskripsi('');
      setCatatan('');
      setError('');
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    simpan.mutate(
      {
        data: {
          kendaraanId,
          itemKode: itemKode || null,
          deskripsi,
          catatan: catatan || null,
        },
      },
      {
        onSuccess: () => {
          toast('sukses', 'Perbaikan tercatat');
          onClose();
        },
        onError: (err) =>
          setError(err instanceof ApiFetchError ? err.message : 'Gagal menyimpan'),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Catat Tindakan Perbaikan"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-perbaikan" loading={simpan.isPending}>
            Simpan
          </Button>
        </>
      }
    >
      <form id="form-perbaikan" onSubmit={submit} className="space-y-4">
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
        <Field label="Armada" htmlFor="perbaikan-kendaraan" required>
          <Select
            id="perbaikan-kendaraan"
            value={kendaraanId}
            onChange={(e) => setKendaraanId(e.target.value)}
            required
          >
            <option value="">— Pilih armada —</option>
            {(kendaraanList ?? []).map((k) => (
              <option key={k.id} value={k.id}>
                {k.nomorPolisi} · {k.namaPO}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Parameter Terkait (opsional)" htmlFor="perbaikan-item">
          <Select id="perbaikan-item" value={itemKode} onChange={(e) => setItemKode(e.target.value)}>
            <option value="">— Tidak spesifik —</option>
            {SEMUA_ITEM.map((item) => (
              <option key={item.kode} value={item.kode}>
                {item.kode} · {item.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Deskripsi Perbaikan" htmlFor="perbaikan-deskripsi" required>
          <Input
            id="perbaikan-deskripsi"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="cth: Penggantian bohlam lampu rem kiri"
            required
          />
        </Field>
        <Field label="Catatan (opsional)" htmlFor="perbaikan-catatan">
          <Textarea
            id="perbaikan-catatan"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Detail bengkel, suku cadang, dsb."
          />
        </Field>
      </form>
    </Dialog>
  );
}
