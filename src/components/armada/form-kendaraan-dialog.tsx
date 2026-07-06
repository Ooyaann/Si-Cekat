'use client';

import { useEffect, useState } from 'react';
import { useSimpanKendaraan } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import { keInputDate, LABEL_JENIS_DOKUMEN } from '@/lib/format';
import type { KendaraanDto, JenisDokumen } from '@/lib/types';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

const JENIS_DOKUMEN: JenisDokumen[] = ['STUK', 'KP_REGULER', 'KP_CADANGAN', 'ASURANSI'];

interface IsiForm {
  nomorPolisi: string;
  namaPO: string;
  merk: string;
  model: string;
  tahun: string;
  kapasitas: string;
  jenisAngkutan: string;
  trayek: string;
  lokasiPool: string;
  status: string;
  dokumen: Record<JenisDokumen, { nomor: string; berlakuSampai: string }>;
}

const FORM_KOSONG: IsiForm = {
  nomorPolisi: '',
  namaPO: '',
  merk: '',
  model: '',
  tahun: String(new Date().getFullYear()),
  kapasitas: '40',
  jenisAngkutan: 'AKAP',
  trayek: '',
  lokasiPool: '',
  status: 'AKTIF',
  dokumen: {
    STUK: { nomor: '', berlakuSampai: '' },
    KP_REGULER: { nomor: '', berlakuSampai: '' },
    KP_CADANGAN: { nomor: '', berlakuSampai: '' },
    ASURANSI: { nomor: '', berlakuSampai: '' },
  },
};

function dariKendaraan(k: KendaraanDto): IsiForm {
  const dokumen = { ...FORM_KOSONG.dokumen };
  for (const jenis of JENIS_DOKUMEN) {
    const dok = k.dokumen.find((d) => d.jenis === jenis);
    dokumen[jenis] = { nomor: dok?.nomor ?? '', berlakuSampai: keInputDate(dok?.berlakuSampai) };
  }
  return {
    nomorPolisi: k.nomorPolisi,
    namaPO: k.namaPO,
    merk: k.merk,
    model: k.model,
    tahun: String(k.tahun),
    kapasitas: String(k.kapasitas),
    jenisAngkutan: k.jenisAngkutan,
    trayek: k.trayek ?? '',
    lokasiPool: k.lokasiPool ?? '',
    status: k.status,
    dokumen,
  };
}

/** Dialog tambah/edit armada beserta empat dokumen wajibnya. */
export function FormKendaraanDialog({
  open,
  onClose,
  kendaraan,
}: {
  open: boolean;
  onClose: () => void;
  /** Bila diisi = mode edit */
  kendaraan?: KendaraanDto | null;
}) {
  const [form, setForm] = useState<IsiForm>(FORM_KOSONG);
  const [error, setError] = useState('');
  const simpan = useSimpanKendaraan();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setForm(kendaraan ? dariKendaraan(kendaraan) : FORM_KOSONG);
      setError('');
    }
  }, [open, kendaraan]);

  const set = (patch: Partial<IsiForm>) => setForm((prev) => ({ ...prev, ...patch }));
  const setDok = (jenis: JenisDokumen, patch: Partial<{ nomor: string; berlakuSampai: string }>) =>
    setForm((prev) => ({
      ...prev,
      dokumen: { ...prev.dokumen, [jenis]: { ...prev.dokumen[jenis], ...patch } },
    }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const payload = {
      nomorPolisi: form.nomorPolisi.trim().toUpperCase(),
      namaPO: form.namaPO,
      merk: form.merk,
      model: form.model,
      tahun: Number(form.tahun),
      kapasitas: Number(form.kapasitas),
      jenisAngkutan: form.jenisAngkutan,
      trayek: form.trayek || null,
      lokasiPool: form.lokasiPool || null,
      status: form.status,
      dokumen: Object.fromEntries(
        JENIS_DOKUMEN.filter(
          (jenis) => form.dokumen[jenis].nomor || form.dokumen[jenis].berlakuSampai,
        ).map((jenis) => [
          jenis,
          {
            nomor: form.dokumen[jenis].nomor || null,
            berlakuSampai: form.dokumen[jenis].berlakuSampai || null,
          },
        ]),
      ),
    };

    simpan.mutate(
      { id: kendaraan?.id, data: payload },
      {
        onSuccess: () => {
          toast('sukses', kendaraan ? 'Data armada diperbarui' : 'Armada baru terdaftar');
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
      title={kendaraan ? `Edit Armada ${kendaraan.kode}` : 'Daftarkan Armada Baru'}
      description="Pastikan data sesuai dokumen kendaraan yang sah"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-kendaraan" loading={simpan.isPending}>
            {kendaraan ? 'Simpan Perubahan' : 'Daftarkan Armada'}
          </Button>
        </>
      }
    >
      <form id="form-kendaraan" onSubmit={submit} className="space-y-4">
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nomor Polisi" htmlFor="nomorPolisi" required hint="Format: B 1234 CD">
            <Input
              id="nomorPolisi"
              value={form.nomorPolisi}
              onChange={(e) => set({ nomorPolisi: e.target.value.toUpperCase() })}
              placeholder="B 1234 CD"
              className="font-mono"
              required
            />
          </Field>
          <Field label="Perusahaan Otobus (PO)" htmlFor="namaPO" required>
            <Input
              id="namaPO"
              value={form.namaPO}
              onChange={(e) => set({ namaPO: e.target.value })}
              placeholder="PO. Sinar Jaya"
              required
            />
          </Field>
          <Field label="Merk" htmlFor="merk" required>
            <Input
              id="merk"
              value={form.merk}
              onChange={(e) => set({ merk: e.target.value })}
              placeholder="Mercedes-Benz"
              required
            />
          </Field>
          <Field label="Model / Tipe" htmlFor="model" required>
            <Input
              id="model"
              value={form.model}
              onChange={(e) => set({ model: e.target.value })}
              placeholder="OH 1626L"
              required
            />
          </Field>
          <Field label="Tahun Pembuatan" htmlFor="tahun" required>
            <Input
              id="tahun"
              type="number"
              min={1990}
              max={new Date().getFullYear() + 1}
              value={form.tahun}
              onChange={(e) => set({ tahun: e.target.value })}
              required
            />
          </Field>
          <Field label="Kapasitas Kursi" htmlFor="kapasitas" required>
            <Input
              id="kapasitas"
              type="number"
              min={1}
              max={100}
              value={form.kapasitas}
              onChange={(e) => set({ kapasitas: e.target.value })}
              required
            />
          </Field>
          <Field label="Jenis Angkutan" htmlFor="jenisAngkutan" required>
            <Select
              id="jenisAngkutan"
              value={form.jenisAngkutan}
              onChange={(e) => set({ jenisAngkutan: e.target.value })}
            >
              <option value="AKAP">AKAP</option>
              <option value="AKDP">AKDP</option>
              <option value="PARIWISATA">Pariwisata</option>
            </Select>
          </Field>
          <Field label="Status" htmlFor="statusKendaraan">
            <Select id="statusKendaraan" value={form.status} onChange={(e) => set({ status: e.target.value })}>
              <option value="AKTIF">Aktif</option>
              <option value="NONAKTIF">Nonaktif</option>
              <option value="DITAHAN">Ditahan (Kerusakan)</option>
            </Select>
          </Field>
          <Field label="Trayek" htmlFor="trayek">
            <Input
              id="trayek"
              value={form.trayek}
              onChange={(e) => set({ trayek: e.target.value })}
              placeholder="Jakarta - Bandung"
            />
          </Field>
          <Field label="Lokasi Pool" htmlFor="lokasiPool">
            <Input
              id="lokasiPool"
              value={form.lokasiPool}
              onChange={(e) => set({ lokasiPool: e.target.value })}
              placeholder="Pool Jakarta Utama"
            />
          </Field>
        </div>

        <div>
          <p className="mb-2 border-b border-slate-200 pb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Dokumen Kendaraan
          </p>
          <div className="space-y-3">
            {JENIS_DOKUMEN.map((jenis) => (
              <div key={jenis} className="grid gap-3 sm:grid-cols-2">
                <Field label={`Nomor ${LABEL_JENIS_DOKUMEN[jenis]}`} htmlFor={`dok-${jenis}`}>
                  <Input
                    id={`dok-${jenis}`}
                    value={form.dokumen[jenis].nomor}
                    onChange={(e) => setDok(jenis, { nomor: e.target.value })}
                    className="font-mono"
                  />
                </Field>
                <Field label="Berlaku Sampai" htmlFor={`dok-${jenis}-tgl`}>
                  <Input
                    id={`dok-${jenis}-tgl`}
                    type="date"
                    value={form.dokumen[jenis].berlakuSampai}
                    onChange={(e) => setDok(jenis, { berlakuSampai: e.target.value })}
                  />
                </Field>
              </div>
            ))}
          </div>
        </div>
      </form>
    </Dialog>
  );
}
