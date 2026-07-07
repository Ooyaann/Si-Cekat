'use client';

import { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { usePengaturan, useSimpanPengaturan } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import { DEFAULT_ITEM_KRITIS, SEKSI_UJI } from '@/lib/inspeksi/form-items';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { ErrorState } from '@/components/ui/states';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';

export default function PengaturanSistemPage() {
  const { data, isLoading, isError, refetch } = usePengaturan();
  const simpan = useSimpanPengaturan();
  const { toast } = useToast();

  const [batasSkorLayak, setBatasSkorLayak] = useState('90');
  const [ambangDokumenHari, setAmbangDokumenHari] = useState('30');
  const [ambangDurasiDetik, setAmbangDurasiDetik] = useState('120');
  const [notifAktif, setNotifAktif] = useState(true);
  const [verifikasiKetat, setVerifikasiKetat] = useState(false);
  const [itemKritis, setItemKritis] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (data) {
      setBatasSkorLayak(String(data.batasSkorLayak));
      setAmbangDokumenHari(String(data.ambangDokumenHari));
      setAmbangDurasiDetik(String(data.ambangDurasiDetik));
      setNotifAktif(data.notifAktif);
      setVerifikasiKetat(data.verifikasiKetat);
      setItemKritis(new Set(data.itemKritis));
    }
  }, [data]);

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const toggleItem = (kode: string) => {
    setItemKritis((prev) => {
      const next = new Set(prev);
      if (next.has(kode)) next.delete(kode);
      else next.add(kode);
      return next;
    });
  };

  const simpanSemua = () => {
    simpan.mutate(
      {
        batasSkorLayak: Number(batasSkorLayak),
        ambangDokumenHari: Number(ambangDokumenHari),
        ambangDurasiDetik: Number(ambangDurasiDetik),
        notifAktif,
        verifikasiKetat,
        itemKritis: Array.from(itemKritis),
      },
      {
        onSuccess: () => toast('sukses', 'Pengaturan tersimpan'),
        onError: (err) =>
          toast('gagal', err instanceof ApiFetchError ? err.message : 'Gagal menyimpan pengaturan'),
      },
    );
  };

  return (
    <>
      <PageHeader
        title="Pengaturan Sistem"
        description="Ambang penilaian & notifikasi — tersimpan di server dan berlaku untuk semua perangkat"
        action={
          <Button onClick={simpanSemua} loading={simpan.isPending}>
            <Save className="size-4" /> Simpan Pengaturan
          </Button>
        }
      />

      <div className="space-y-4">
        <Card>
          <CardHeader
            title="Ambang Penilaian & Peringatan"
            description="Perubahan hanya memengaruhi inspeksi yang dikirim setelah disimpan"
          />
          <CardBody className="grid gap-4 sm:grid-cols-3">
            <Field
              label="Batas Skor Layak (%)"
              htmlFor="batasSkor"
              hint="Skor di bawah ini berstatus Peringatan"
            >
              <Input
                id="batasSkor"
                type="number"
                min={50}
                max={100}
                value={batasSkorLayak}
                onChange={(e) => setBatasSkorLayak(e.target.value)}
              />
            </Field>
            <Field
              label="Peringatan Dokumen (hari)"
              htmlFor="ambangDok"
              hint="Peringatan mulai N hari sebelum dokumen habis"
            >
              <Input
                id="ambangDok"
                type="number"
                min={7}
                max={120}
                value={ambangDokumenHari}
                onChange={(e) => setAmbangDokumenHari(e.target.value)}
              />
            </Field>
            <Field
              label="Durasi Minimum Wajar (detik)"
              htmlFor="ambangDurasi"
              hint="Pengisian lebih cepat dari ini dicurigai"
            >
              <Input
                id="ambangDurasi"
                type="number"
                min={30}
                max={1800}
                value={ambangDurasiDetik}
                onChange={(e) => setAmbangDurasiDetik(e.target.value)}
              />
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Notifikasi & Siklus Perbaikan" />
          <CardBody className="space-y-4">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={notifAktif}
                onChange={(e) => setNotifAktif(e.target.checked)}
                className="size-4 rounded border-slate-300 accent-primary-700"
              />
              <span className="text-sm font-medium text-slate-700">
                Aktifkan pusat notifikasi (armada tidak layak, dokumen habis, indikasi pengisian cepat)
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={verifikasiKetat}
                onChange={(e) => setVerifikasiKetat(e.target.checked)}
                className="mt-0.5 size-4 rounded border-slate-300 accent-primary-700"
              />
              <span className="text-sm font-medium text-slate-700">
                Mode verifikasi ketat — armada yang ditahan tidak otomatis aktif saat perbaikan
                selesai; wajib <strong>lulus inspeksi ulang</strong> terlebih dahulu
              </span>
            </label>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Item Kritis"
            description="Kegagalan pada item bertanda kritis membuat armada langsung TIDAK LAYAK. Bawaan: seluruh Seksi I dan II."
            action={
              <Button variant="ghost" size="sm" onClick={() => setItemKritis(new Set(DEFAULT_ITEM_KRITIS))}>
                <RotateCcw className="size-3.5" /> Kembalikan Bawaan
              </Button>
            }
          />
          <div className="divide-y divide-slate-100">
            {SEKSI_UJI.map((seksi) => (
              <div key={seksi.kode} className="px-5 py-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Seksi {seksi.kode} — {seksi.judul}
                </p>
                <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {seksi.kelompok.flatMap((kel) =>
                    kel.items.map((item) => (
                      <label
                        key={item.kode}
                        className={cn(
                          'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors',
                          itemKritis.has(item.kode)
                            ? 'border-red-200 bg-red-50/60'
                            : 'border-slate-200 hover:bg-slate-50',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={itemKritis.has(item.kode)}
                          onChange={() => toggleItem(item.kode)}
                          className="size-4 rounded border-slate-300 accent-red-600"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-medium text-slate-800">{item.label}</span>
                          <span className="font-mono text-[10px] text-slate-400">{item.kode}</span>
                        </span>
                      </label>
                    )),
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
