'use client';

import { useEffect, useState } from 'react';
import { useKendaraanList, useSimpanSupir } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import { keInputDate } from '@/lib/format';
import type { SupirDto } from '@/lib/types';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

interface IsiForm {
  nama: string;
  nomorSIM: string;
  tipeSIM: string;
  masaBerlakuSIM: string;
  tanggalLahir: string;
  telepon: string;
  alamat: string;
  pin: string;
  kendaraanAktifId: string;
  status: string;
}

const FORM_KOSONG: IsiForm = {
  nama: '',
  nomorSIM: '',
  tipeSIM: 'B1 Umum',
  masaBerlakuSIM: '',
  tanggalLahir: '',
  telepon: '',
  alamat: '',
  pin: '',
  kendaraanAktifId: '',
  status: 'AKTIF',
};

/** Dialog tambah/edit supir. Saat tambah, PIN wajib; saat edit, PIN opsional (reset). */
export function FormSupirDialog({
  open,
  onClose,
  supir,
}: {
  open: boolean;
  onClose: () => void;
  supir?: SupirDto | null;
}) {
  const [form, setForm] = useState<IsiForm>(FORM_KOSONG);
  const [error, setError] = useState('');
  const simpan = useSimpanSupir();
  const { data: kendaraanList } = useKendaraanList({ status: 'AKTIF' });
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setForm(
        supir
          ? {
              nama: supir.user.nama,
              nomorSIM: supir.nomorSIM,
              tipeSIM: supir.tipeSIM,
              masaBerlakuSIM: keInputDate(supir.masaBerlakuSIM),
              tanggalLahir: keInputDate(supir.tanggalLahir),
              telepon: supir.telepon ?? '',
              alamat: supir.alamat ?? '',
              pin: '',
              kendaraanAktifId: supir.kendaraanAktif?.id ?? '',
              status: supir.status,
            }
          : FORM_KOSONG,
      );
      setError('');
    }
  }, [open, supir]);

  const set = (patch: Partial<IsiForm>) => setForm((prev) => ({ ...prev, ...patch }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const payload: Record<string, unknown> = {
      nama: form.nama,
      nomorSIM: form.nomorSIM,
      tipeSIM: form.tipeSIM,
      masaBerlakuSIM: form.masaBerlakuSIM,
      tanggalLahir: form.tanggalLahir || null,
      telepon: form.telepon || null,
      alamat: form.alamat || null,
      kendaraanAktifId: form.kendaraanAktifId || null,
      status: form.status,
    };
    // PIN dikirim hanya bila diisi (wajib saat tambah, opsional saat edit)
    if (form.pin) payload.pin = form.pin;

    simpan.mutate(
      { id: supir?.id, data: payload },
      {
        onSuccess: (hasil) => {
          toast(
            'sukses',
            supir ? 'Data supir diperbarui' : `Supir terdaftar dengan ID ${hasil.kode}`,
          );
          onClose();
        },
        onError: (err) =>
          setError(err instanceof ApiFetchError ? err.message : 'Gagal menyimpan data'),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={supir ? `Edit Supir ${supir.kode}` : 'Daftarkan Supir Baru'}
      description={
        supir
          ? 'Kosongkan PIN bila tidak ingin meresetnya'
          : 'ID supir (DRV-xxxx) dibuat otomatis dan dipakai untuk login'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-supir" loading={simpan.isPending}>
            {supir ? 'Simpan Perubahan' : 'Daftarkan Supir'}
          </Button>
        </>
      }
    >
      <form id="form-supir" onSubmit={submit} className="space-y-4">
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nama Lengkap" htmlFor="nama" required className="sm:col-span-2">
            <Input
              id="nama"
              value={form.nama}
              onChange={(e) => set({ nama: e.target.value })}
              placeholder="Budi Santoso"
              required
            />
          </Field>
          <Field label="Nomor SIM" htmlFor="nomorSIM" required>
            <Input
              id="nomorSIM"
              value={form.nomorSIM}
              onChange={(e) => set({ nomorSIM: e.target.value })}
              placeholder="8291-3321-998"
              className="font-mono"
              required
            />
          </Field>
          <Field label="Golongan SIM" htmlFor="tipeSIM" required>
            <Select id="tipeSIM" value={form.tipeSIM} onChange={(e) => set({ tipeSIM: e.target.value })}>
              <option value="B1 Umum">B1 Umum</option>
              <option value="B2 Umum">B2 Umum</option>
            </Select>
          </Field>
          <Field label="Masa Berlaku SIM" htmlFor="masaBerlakuSIM" required>
            <Input
              id="masaBerlakuSIM"
              type="date"
              value={form.masaBerlakuSIM}
              onChange={(e) => set({ masaBerlakuSIM: e.target.value })}
              required
            />
          </Field>
          <Field label="Tanggal Lahir" htmlFor="tanggalLahir">
            <Input
              id="tanggalLahir"
              type="date"
              value={form.tanggalLahir}
              onChange={(e) => set({ tanggalLahir: e.target.value })}
            />
          </Field>
          <Field label="Nomor Telepon" htmlFor="telepon" hint="Format: 08xxxxxxxxxx">
            <Input
              id="telepon"
              value={form.telepon}
              onChange={(e) => set({ telepon: e.target.value })}
              placeholder="081234567890"
              inputMode="tel"
            />
          </Field>
          <Field
            label={supir ? 'PIN Baru (opsional)' : 'PIN Login'}
            htmlFor="pin"
            required={!supir}
            hint="4-6 digit angka, dipakai supir untuk masuk aplikasi"
          >
            <Input
              id="pin"
              value={form.pin}
              onChange={(e) => set({ pin: e.target.value.replace(/\D/g, '').slice(0, 6) })}
              placeholder={supir ? 'Kosongkan bila tetap' : 'cth: 1234'}
              inputMode="numeric"
              className="font-mono"
              required={!supir}
            />
          </Field>
          <Field label="Bus yang Ditugaskan" htmlFor="kendaraanAktifId">
            <Select
              id="kendaraanAktifId"
              value={form.kendaraanAktifId}
              onChange={(e) => set({ kendaraanAktifId: e.target.value })}
            >
              <option value="">— Belum ditugaskan —</option>
              {(kendaraanList ?? []).map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nomorPolisi} · {k.namaPO}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status Akun" htmlFor="statusSupir">
            <Select id="statusSupir" value={form.status} onChange={(e) => set({ status: e.target.value })}>
              <option value="AKTIF">Aktif</option>
              <option value="NONAKTIF">Nonaktif</option>
            </Select>
          </Field>
          <Field label="Alamat" htmlFor="alamat" className="sm:col-span-2">
            <Input
              id="alamat"
              value={form.alamat}
              onChange={(e) => set({ alamat: e.target.value })}
              placeholder="Alamat domisili"
            />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}
