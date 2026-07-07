'use client';

import { useEffect, useState } from 'react';
import { KeyRound, Plus, Trash2 } from 'lucide-react';
import { useAkunAdminList, useHapusAkunAdmin, useMe, useSimpanAkunAdmin } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import type { AkunAdminDto } from '@/lib/types';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input, Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { formatTanggal } from '@/lib/format';

export default function AkunAdminPage() {
  const { data, isLoading, isError, refetch } = useAkunAdminList();
  const { data: me } = useMe();
  const hapus = useHapusAkunAdmin();
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [dipilih, setDipilih] = useState<AkunAdminDto | null>(null);
  const [hapusTarget, setHapusTarget] = useState<AkunAdminDto | null>(null);

  const konfirmasiHapus = () => {
    if (!hapusTarget) return;
    hapus.mutate(hapusTarget.id, {
      onSuccess: () => {
        toast('sukses', `Akun ${hapusTarget.username} dihapus`);
        setHapusTarget(null);
      },
      onError: (err) => {
        toast('gagal', err instanceof ApiFetchError ? err.message : 'Gagal menghapus akun');
        setHapusTarget(null);
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Akun Admin"
        description="Kelola akun petugas administrator yang dapat mengakses portal ini"
        action={
          <Button
            onClick={() => {
              setDipilih(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> Tambah Admin
          </Button>
        }
      />

      <Card>
        {isLoading ? (
          <TabelSkeleton baris={3} />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState title="Belum ada akun admin" />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <Th>Nama</Th>
                <Th>Username</Th>
                <Th>Peran</Th>
                <Th>Dibuat</Th>
                <Th>Status</Th>
                <Th className="text-right">Aksi</Th>
              </THead>
              <TBody>
                {data.map((akun) => {
                  const diriSendiri = akun.id === me?.id;
                  const terkunci =
                    akun.terkunciSampai && new Date(akun.terkunciSampai).getTime() > Date.now();
                  return (
                    <Tr key={akun.id}>
                      <Td>
                        <span className="text-xs font-medium">{akun.nama}</span>
                        {diriSendiri && (
                          <Badge tone="blue" className="ml-2">
                            Anda
                          </Badge>
                        )}
                      </Td>
                      <Td className="font-mono text-xs">{akun.username}</Td>
                      <Td>
                        <Badge tone={akun.role === 'ADMIN' ? 'blue' : 'slate'}>
                          {akun.role === 'ADMIN' ? 'Supervisor' : 'Petugas'}
                        </Badge>
                      </Td>
                      <Td className="tnum text-xs">{formatTanggal(akun.createdAt)}</Td>
                      <Td>
                        {terkunci ? (
                          <Badge tone="red">Terkunci Sementara</Badge>
                        ) : (
                          <Badge tone="green">Aktif</Badge>
                        )}
                      </Td>
                      <Td>
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            aria-label={`Reset password ${akun.username}`}
                            title="Ubah nama / reset password"
                            onClick={() => {
                              setDipilih(akun);
                              setFormOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
                          >
                            <KeyRound className="size-4" />
                          </button>
                          {!diriSendiri && (
                            <button
                              type="button"
                              aria-label={`Hapus ${akun.username}`}
                              onClick={() => setHapusTarget(akun)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                        </div>
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </div>
        )}
      </Card>

      <FormAkunDialog open={formOpen} onClose={() => setFormOpen(false)} akun={dipilih} />

      <ConfirmDialog
        open={!!hapusTarget}
        onClose={() => setHapusTarget(null)}
        onConfirm={konfirmasiHapus}
        loading={hapus.isPending}
        title="Hapus Akun Admin?"
        confirmLabel="Ya, hapus"
        message={
          <>
            Akun <strong>{hapusTarget?.nama}</strong> (
            <span className="font-mono">{hapusTarget?.username}</span>) tidak akan bisa masuk lagi.
            Jejak auditnya tetap tersimpan.
          </>
        }
      />
    </>
  );
}

function FormAkunDialog({
  open,
  onClose,
  akun,
}: {
  open: boolean;
  onClose: () => void;
  akun: AkunAdminDto | null;
}) {
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'PETUGAS'>('PETUGAS');
  const [error, setError] = useState('');
  const simpan = useSimpanAkunAdmin();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setNama(akun?.nama ?? '');
      setUsername(akun?.username ?? '');
      setPassword('');
      setRole('PETUGAS');
      setError('');
    }
  }, [open, akun]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = akun
      ? { nama, ...(password ? { password } : {}) }
      : { nama, username, password, role };

    simpan.mutate(
      { id: akun?.id, data: payload },
      {
        onSuccess: () => {
          toast('sukses', akun ? 'Akun diperbarui' : 'Akun baru ditambahkan');
          onClose();
        },
        onError: (err) => setError(err instanceof ApiFetchError ? err.message : 'Gagal menyimpan'),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={akun ? `Ubah Akun ${akun.username}` : 'Tambah Akun Baru'}
      description={akun ? 'Kosongkan password bila tidak ingin meresetnya' : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-akun-admin" loading={simpan.isPending}>
            {akun ? 'Simpan' : 'Tambah'}
          </Button>
        </>
      }
    >
      <form id="form-akun-admin" onSubmit={submit} className="space-y-4">
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
        <Field label="Nama Lengkap" htmlFor="akun-nama" required>
          <Input id="akun-nama" value={nama} onChange={(e) => setNama(e.target.value)} required />
        </Field>
        {!akun && (
          <>
            <Field label="Username" htmlFor="akun-username" required hint="3-30 karakter, tanpa spasi">
              <Input
                id="akun-username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                className="font-mono"
                required
              />
            </Field>
            <Field
              label="Peran"
              htmlFor="akun-role"
              hint="Petugas: operasional harian. Supervisor: kendali penuh (pengaturan, akun, audit, hapus)."
            >
              <Select
                id="akun-role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'ADMIN' | 'PETUGAS')}
              >
                <option value="PETUGAS">Petugas</option>
                <option value="ADMIN">Supervisor</option>
              </Select>
            </Field>
          </>
        )}
        <Field
          label={akun ? 'Password Baru (opsional)' : 'Password'}
          htmlFor="akun-password"
          required={!akun}
          hint="Minimal 6 karakter"
        >
          <Input
            id="akun-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required={!akun}
          />
        </Field>
      </form>
    </Dialog>
  );
}
