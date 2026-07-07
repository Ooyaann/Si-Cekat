'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Home,
  Send,
  XCircle,
} from 'lucide-react';
import { useKendaraanList, useSubmitInspeksi } from '@/hooks/queries';
import { ApiFetchError } from '@/lib/api/client';
import { SEKSI_UJI, SEMUA_ITEM, isKondisiOk, type SeksiKode } from '@/lib/inspeksi/form-items';
import type { HasilSubmitInspeksi, KendaraanDto } from '@/lib/types';
import { LABEL_SANKSI } from '@/lib/format';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { LoadingState } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { useDraftInspeksi, bisaLanjut, itemBelumLengkap, type DraftInspeksi, type IsianItem } from '@/components/inspeksi/form/draft';
import { ItemInput } from '@/components/inspeksi/form/item-input';
import { SignatureCanvas } from '@/components/inspeksi/form/signature-canvas';
import { StepIndicator } from '@/components/inspeksi/form/step-indicator';
import { cn } from '@/lib/cn';

export default function InspeksiBaruPage() {
  const { draft, siap, ubah, ubahIsian, reset } = useDraftInspeksi();
  const { data: kendaraanList } = useKendaraanList();
  const submit = useSubmitInspeksi();
  const router = useRouter();

  const [error, setError] = useState('');
  const [setuju, setSetuju] = useState(false);
  const [hasil, setHasil] = useState<HasilSubmitInspeksi | null>(null);
  const [sorot, setSorot] = useState<string | null>(null);
  const { toast } = useToast();

  // Setiap ganti langkah, mulai dari atas halaman. Sengaja instan (bukan
  // smooth): scroll halus dari bawah sering terpotong saat konten langkah
  // baru dirender, sehingga terasa "tertinggal di bawah".
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [draft.langkah]);

  const kendaraan = useMemo(
    () => (kendaraanList ?? []).find((k) => k.id === draft.kendaraanId),
    [kendaraanList, draft.kendaraanId],
  );

  if (!siap) return <LoadingState />;
  if (hasil) return <LayarHasil hasil={hasil} onSelesai={() => router.push('/supir/dashboard')} />;

  const kirim = () => {
    setError('');
    const items = SEMUA_ITEM.map((item) => {
      const isian = draft.isian[item.kode] ?? {};
      return {
        kode: item.kode,
        kondisi: isian.kondisi ?? '',
        detailKanan: isian.detailKanan,
        detailKiri: isian.detailKiri,
        keterangan: isian.keterangan,
      };
    });

    submit.mutate(
      {
        kendaraanId: draft.kendaraanId,
        lokasiTipe: draft.lokasiTipe,
        lokasiNama: draft.lokasiNama.trim(),
        catatan: draft.catatan.trim() || undefined,
        tandaTangan: draft.tandaTangan,
        waktuMulai: draft.waktuMulai,
        items,
      },
      {
        onSuccess: (data) => {
          reset();
          setHasil(data);
        },
        onError: (err) =>
          setError(err instanceof ApiFetchError ? err.message : 'Gagal mengirim — periksa koneksi Anda'),
      },
    );
  };

  const lanjutOk = bisaLanjut(draft.langkah, draft);

  /** Lanjut bila lengkap; bila belum, gulir & sorot item pertama yang kosong. */
  const lanjut = () => {
    if (lanjutOk) {
      ubah({ langkah: draft.langkah + 1 });
      return;
    }
    if (draft.langkah >= 2 && draft.langkah <= 4) {
      const seksi = (['I', 'II', 'III'] as const)[draft.langkah - 2];
      const belum = itemBelumLengkap(seksi, draft)[0];
      if (belum) {
        document
          .getElementById(`item-${belum.kode}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setSorot(belum.kode);
        setTimeout(() => setSorot(null), 1800);
      }
      toast('peringatan', 'Masih ada parameter yang belum lengkap');
    } else if (draft.langkah === 1) {
      toast('peringatan', 'Pilih bus dan isi nama lokasi terlebih dahulu');
    } else {
      toast('peringatan', 'Tanda tangan wajib diisi sebelum lanjut');
    }
  };

  const kembali = () => {
    ubah({ langkah: draft.langkah - 1 });
  };

  return (
    <div className="space-y-4">
      <StepIndicator aktif={draft.langkah} />

      {draft.langkah === 1 && (
        <LangkahKendaraan draft={draft} ubah={ubah} kendaraanList={kendaraanList ?? []} />
      )}
      {draft.langkah === 2 && <LangkahSeksi seksi="I" draft={draft} ubahIsian={ubahIsian} sorot={sorot} />}
      {draft.langkah === 3 && <LangkahSeksi seksi="II" draft={draft} ubahIsian={ubahIsian} sorot={sorot} />}
      {draft.langkah === 4 && <LangkahSeksi seksi="III" draft={draft} ubahIsian={ubahIsian} sorot={sorot} />}
      {draft.langkah === 5 && <LangkahFinalisasi draft={draft} ubah={ubah} />}
      {draft.langkah === 6 && (
        <LangkahReview
          draft={draft}
          kendaraan={kendaraan}
          setuju={setuju}
          setSetuju={setSetuju}
          error={error}
        />
      )}

      {/* Navigasi langkah — sticky agar selalu terjangkau ibu jari */}
      <div className="sticky bottom-[92px] z-10 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 px-3 py-2.5 shadow-lg shadow-slate-900/5 backdrop-blur-sm">
        {draft.langkah > 1 ? (
          <Button variant="secondary" onClick={kembali}>
            <ArrowLeft className="size-4" /> Kembali
          </Button>
        ) : (
          <span />
        )}

        {draft.langkah < 6 ? (
          <Button onClick={lanjut} className={cn(!lanjutOk && 'opacity-70')}>
            Lanjut <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={kirim} loading={submit.isPending} disabled={!setuju}>
            <Send className="size-4" /> Kirim Hasil Inspeksi
          </Button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Langkah 1 — Data kendaraan & lokasi
// ---------------------------------------------------------------------------

function LangkahKendaraan({
  draft,
  ubah,
  kendaraanList,
}: {
  draft: DraftInspeksi;
  ubah: (patch: Partial<DraftInspeksi>) => void;
  kendaraanList: KendaraanDto[];
}) {
  const kendaraan = kendaraanList.find((k) => k.id === draft.kendaraanId);
  return (
    <Card>
      <CardHeader
        title="Data Kendaraan & Lokasi"
        description="Pilih bus yang akan diperiksa dan lokasi pemeriksaan"
      />
      <CardBody className="space-y-4">
        <Field label="Bus yang Diperiksa" htmlFor="kendaraan" required>
          <Select
            id="kendaraan"
            value={draft.kendaraanId}
            onChange={(e) => ubah({ kendaraanId: e.target.value })}
          >
            <option value="">— Pilih bus —</option>
            {kendaraanList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nomorPolisi} · {k.namaPO} ({k.merk} {k.model})
                {k.status === 'DITAHAN' ? ' — VERIFIKASI ULANG' : ''}
              </option>
            ))}
          </Select>
        </Field>

        {kendaraan && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p>
              <span className="font-semibold">{kendaraan.namaPO}</span> · {kendaraan.merk}{' '}
              {kendaraan.model} ({kendaraan.tahun}) · {kendaraan.kapasitas} kursi
            </p>
            {kendaraan.trayek && <p className="mt-0.5">Trayek: {kendaraan.trayek}</p>}
          </div>
        )}

        <Field label="Tipe Lokasi" htmlFor="lokasiTipe" required>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['POOL', 'Pool'],
                ['TERMINAL', 'Terminal'],
                ['LAINNYA', 'Lainnya'],
              ] as const
            ).map(([nilai, label]) => (
              <button
                key={nilai}
                type="button"
                onClick={() => ubah({ lokasiTipe: nilai })}
                className={cn(
                  'rounded-lg border px-3 py-2 text-xs font-bold transition-colors',
                  draft.lokasiTipe === nilai
                    ? 'border-primary-700 bg-primary-700 text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Nama Lokasi" htmlFor="lokasiNama" required>
          <Input
            id="lokasiNama"
            value={draft.lokasiNama}
            onChange={(e) => ubah({ lokasiNama: e.target.value })}
            placeholder="cth: Pool Jakarta Utama / Terminal Leuwipanjang"
          />
        </Field>
      </CardBody>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Langkah 2-4 — Seksi I / II / III
// ---------------------------------------------------------------------------

function LangkahSeksi({
  seksi,
  draft,
  ubahIsian,
  sorot,
}: {
  seksi: SeksiKode;
  draft: DraftInspeksi;
  ubahIsian: (kode: string, patch: IsianItem) => void;
  sorot: string | null;
}) {
  const seksiDef = SEKSI_UJI.find((s) => s.kode === seksi)!;
  const semuaItem = seksiDef.kelompok.flatMap((k) => k.items);
  const belum = itemBelumLengkap(seksi, draft).length;

  return (
    <div className="space-y-4">
      <Card>
        <CardBody className="flex items-center justify-between gap-3 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Seksi {seksi} — {seksiDef.judul}
            </h2>
            <p className="text-xs text-slate-500">{seksiDef.deskripsi}</p>
          </div>
          <span
            className={cn(
              'tnum shrink-0 rounded-full px-2.5 py-1 text-xs font-bold',
              belum === 0 ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-500',
            )}
          >
            {semuaItem.length - belum}/{semuaItem.length}
          </span>
        </CardBody>
      </Card>

      {seksiDef.kelompok.map((kelompok) => (
        <Card key={kelompok.kode}>
          {seksiDef.kelompok.length > 1 && (
            <CardHeader title={`${kelompok.kode}. ${kelompok.judul}`} className="py-3" />
          )}
          <div className="divide-y divide-slate-100">
            {kelompok.items.map((item) => (
              <div
                key={item.kode}
                id={`item-${item.kode}`}
                className={cn(
                  'space-y-2.5 px-5 py-4 transition-shadow',
                  sorot === item.kode && 'rounded-lg ring-2 ring-inset ring-amber-400',
                )}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                  <p className="font-mono text-[11px] text-slate-400">{item.kode}</p>
                </div>
                <ItemInput
                  item={item}
                  isian={draft.isian[item.kode]}
                  onChange={(patch) => ubahIsian(item.kode, patch)}
                />
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Langkah 5 — Finalisasi (catatan + tanda tangan)
// ---------------------------------------------------------------------------

function LangkahFinalisasi({
  draft,
  ubah,
}: {
  draft: DraftInspeksi;
  ubah: (patch: Partial<DraftInspeksi>) => void;
}) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Catatan Tambahan" description="Temuan lain yang perlu diketahui petugas (opsional)" />
        <CardBody>
          <Textarea
            value={draft.catatan}
            onChange={(e) => ubah({ catatan: e.target.value })}
            placeholder="cth: Ada suara aneh dari mesin saat idle…"
            maxLength={2000}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Tanda Tangan Pengemudi"
          description="Tanda tangan digital sebagai pernyataan kebenaran pengisian"
        />
        <CardBody>
          <SignatureCanvas value={draft.tandaTangan} onChange={(ttd) => ubah({ tandaTangan: ttd })} />
          {!draft.tandaTangan && (
            <p className="mt-1 text-xs font-medium text-amber-700">Tanda tangan wajib diisi.</p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Langkah 6 — Review sebelum kirim
// ---------------------------------------------------------------------------

function LangkahReview({
  draft,
  kendaraan,
  setuju,
  setSetuju,
  error,
}: {
  draft: DraftInspeksi;
  kendaraan: KendaraanDto | undefined;
  setuju: boolean;
  setSetuju: (v: boolean) => void;
  error: string;
}) {
  const bermasalah = SEMUA_ITEM.filter((item) => {
    const isian = draft.isian[item.kode];
    return isian?.kondisi && !isKondisiOk(item.tipe, isian.kondisi);
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Ringkasan Isian" description="Periksa kembali sebelum dikirim — hasil tidak dapat diubah" />
        <CardBody className="space-y-3">
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <p className="font-mono font-bold text-slate-900">{kendaraan?.nomorPolisi}</p>
            <p className="text-xs text-slate-500">
              {kendaraan?.namaPO} · {kendaraan?.merk} {kendaraan?.model}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Lokasi: {draft.lokasiTipe === 'POOL' ? 'Pool' : draft.lokasiTipe === 'TERMINAL' ? 'Terminal' : 'Lainnya'}{' '}
              — {draft.lokasiNama}
            </p>
          </div>

          {bermasalah.length === 0 ? (
            <div className="flex items-center gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3">
              <CheckCircle2 className="size-5 shrink-0 text-green-600" />
              <p className="text-sm font-medium text-green-800">
                Seluruh 31 parameter dinyatakan dalam kondisi baik.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-red-800">
                <AlertTriangle className="size-4" /> {bermasalah.length} item dilaporkan bermasalah:
              </p>
              <ul className="space-y-0.5 text-xs text-red-700">
                {bermasalah.map((item) => (
                  <li key={item.kode}>
                    <span className="font-mono">{item.kode}</span> — {item.label}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {draft.catatan && (
            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <span className="font-semibold">Catatan:</span> {draft.catatan}
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={setuju}
              onChange={(e) => setSetuju(e.target.checked)}
              className="mt-0.5 size-4 rounded border-slate-300 accent-primary-700"
            />
            <span className="text-sm text-slate-700">
              Saya menyatakan bahwa seluruh isian di atas <strong>benar sesuai kondisi nyata</strong>{' '}
              kendaraan. Status kelaikan akan dihitung otomatis oleh sistem dan tercatat permanen.
            </span>
          </label>
          {error && (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Layar hasil setelah kirim
// ---------------------------------------------------------------------------

function LayarHasil({ hasil, onSelesai }: { hasil: HasilSubmitInspeksi; onSelesai: () => void }) {
  const tampilan = {
    LAYAK: {
      ikon: <CheckCircle2 className="size-14 text-green-600" />,
      judul: 'LAYAK JALAN',
      warna: 'text-green-700',
      pesan: 'Armada memenuhi seluruh standar kelaikan dan diijinkan beroperasi.',
    },
    PERINGATAN: {
      ikon: <AlertTriangle className="size-14 text-amber-500" />,
      judul: 'PERINGATAN',
      warna: 'text-amber-600',
      pesan: 'Armada boleh beroperasi dengan catatan item bermasalah wajib segera diperbaiki.',
    },
    TIDAK_LAYAK: {
      ikon: <XCircle className="size-14 text-red-600" />,
      judul: 'TIDAK LAYAK JALAN',
      warna: 'text-red-700',
      pesan: 'Armada dilarang beroperasi sampai perbaikan dilakukan dan diverifikasi.',
    },
  }[hasil.statusFinal];

  return (
    <div className="space-y-4">
      <Card>
        <CardBody className="flex flex-col items-center py-10 text-center">
          {tampilan.ikon}
          <p className="mt-3 font-mono text-xs text-slate-400">{hasil.nomor}</p>
          <h1 className={cn('mt-1 text-2xl font-bold', tampilan.warna)}>{tampilan.judul}</h1>
          <p className="tnum mt-2 text-4xl font-bold text-slate-900">{hasil.skorPersen}%</p>
          <p className="text-xs text-slate-400">skor kepatuhan</p>
          <p className="mt-4 max-w-sm text-sm text-slate-600">{tampilan.pesan}</p>
          <p className="mt-2 text-xs font-semibold text-slate-500">
            {LABEL_SANKSI[hasil.sanksi] ?? hasil.sanksi}
          </p>
        </CardBody>
      </Card>

      {hasil.itemBermasalah.length > 0 && (
        <Card>
          <CardHeader title={`Item Bermasalah (${hasil.itemBermasalah.length})`} />
          <div className="divide-y divide-slate-100">
            {hasil.itemBermasalah.map((item) => (
              <p key={`${item.kode}-${item.label}`} className="px-5 py-2.5 text-sm text-slate-700">
                <span className="font-mono text-xs text-slate-400">{item.kode}</span> — {item.label}
              </p>
            ))}
          </div>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Link href={`/supir/inspeksi/${hasil.id}`} className="grow">
          <Button variant="secondary" className="w-full">
            <ClipboardCheck className="size-4" /> Lihat Detail Lengkap
          </Button>
        </Link>
        <Button onClick={onSelesai} className="grow">
          <Home className="size-4" /> Kembali ke Beranda
        </Button>
      </div>
    </div>
  );
}
