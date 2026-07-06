/**
 * Mesin penilaian kelaikan (scoring) — berjalan DI SERVER.
 *
 * Aturan status akhir (sesuai regulasi ramp check pada formulir resmi):
 * 1. Gagal pada item kritis Seksi I (administrasi)  -> TIDAK_LAYAK + tilang & dilarang operasional
 * 2. Gagal pada item kritis Seksi II (teknis utama)  -> TIDAK_LAYAK + dilarang operasional
 * 3. Gagal item non-kritis / skor di bawah ambang    -> PERINGATAN + wajib perbaikan
 * 4. Selain itu                                       -> LAYAK
 *
 * Fungsi ini pure (tanpa akses DB) supaya mudah diuji; ambang & daftar item
 * kritis diambil dari tabel `pengaturan` oleh pemanggilnya.
 */

import { ITEM_BY_KODE, isKondisiOk } from './form-items';

export interface ItemPenilaian {
  kode: string;
  kondisi: string;
  /** Untuk item kanan/kiri: false berarti sisi tersebut bermasalah */
  detailKanan?: boolean | null;
  detailKiri?: boolean | null;
}

export interface OpsiPenilaian {
  /** Skor minimal (%) agar tidak jatuh ke PERINGATAN. */
  batasSkorLayak: number;
  /** Kode item yang dianggap kritis (gagal = TIDAK LAYAK). */
  itemKritis: string[];
}

export type StatusFinal = 'LAYAK' | 'PERINGATAN' | 'TIDAK_LAYAK';
export type SanksiFinal =
  | 'DIIJINKAN_OPERASIONAL'
  | 'PERINGATAN_PERBAIKI'
  | 'DILARANG_OPERASIONAL'
  | 'TILANG_DILARANG_OPERASIONAL';

export interface ItemBermasalah {
  kode: string;
  label: string;
  seksi: 'I' | 'II' | 'III';
}

export interface HasilPenilaian {
  statusFinal: StatusFinal;
  sanksi: SanksiFinal;
  skorPersen: number;
  itemBermasalah: ItemBermasalah[];
}

export function nilaiInspeksi(items: ItemPenilaian[], opsi: OpsiPenilaian): HasilPenilaian {
  const kritisSet = new Set(opsi.itemKritis);

  let gagalSeksiI = false;
  let gagalSeksiII = false;
  let gagalNonKritis = false;

  let totalItem = 0;
  let itemOk = 0;
  const itemBermasalah: ItemBermasalah[] = [];

  for (const isian of items) {
    const master = ITEM_BY_KODE.get(isian.kode);
    if (!master) continue; // kode tidak dikenal — sudah ditolak validasi endpoint

    totalItem++;
    const ok = isKondisiOk(master.tipe, isian.kondisi);

    if (ok) {
      itemOk++;
      continue;
    }

    if (kritisSet.has(isian.kode)) {
      if (master.seksi === 'I') gagalSeksiI = true;
      else gagalSeksiII = true;
    } else {
      gagalNonKritis = true;
    }

    // Item kanan/kiri dicatat per sisi yang bermasalah agar log perbaikan presisi
    if (master.tipe === 'toggle_lr' && (isian.detailKanan != null || isian.detailKiri != null)) {
      if (isian.detailKanan === false) {
        itemBermasalah.push({ kode: isian.kode, label: `${master.label} (Kanan)`, seksi: master.seksi });
      }
      if (isian.detailKiri === false) {
        itemBermasalah.push({ kode: isian.kode, label: `${master.label} (Kiri)`, seksi: master.seksi });
      }
      // Jika fail tapi detail tidak menyebut sisi, catat item utuh
      if (isian.detailKanan !== false && isian.detailKiri !== false) {
        itemBermasalah.push({ kode: isian.kode, label: master.label, seksi: master.seksi });
      }
    } else {
      itemBermasalah.push({ kode: isian.kode, label: master.label, seksi: master.seksi });
    }
  }

  const skorPersen = totalItem > 0 ? Math.round((itemOk / totalItem) * 100) : 0;

  let statusFinal: StatusFinal = 'LAYAK';
  let sanksi: SanksiFinal = 'DIIJINKAN_OPERASIONAL';

  if (gagalSeksiI) {
    statusFinal = 'TIDAK_LAYAK';
    sanksi = 'TILANG_DILARANG_OPERASIONAL';
  } else if (gagalSeksiII) {
    statusFinal = 'TIDAK_LAYAK';
    sanksi = 'DILARANG_OPERASIONAL';
  } else if (gagalNonKritis || skorPersen < opsi.batasSkorLayak) {
    statusFinal = 'PERINGATAN';
    sanksi = 'PERINGATAN_PERBAIKI';
  }

  return { statusFinal, sanksi, skorPersen, itemBermasalah };
}

// ---------------------------------------------------------------------------
// Label tampilan (dipakai UI dan ekspor laporan agar konsisten)
// ---------------------------------------------------------------------------

export const LABEL_STATUS: Record<StatusFinal, string> = {
  LAYAK: 'Layak Jalan',
  PERINGATAN: 'Peringatan',
  TIDAK_LAYAK: 'Tidak Layak Jalan',
};

export const LABEL_SANKSI: Record<SanksiFinal, string> = {
  DIIJINKAN_OPERASIONAL: 'Diijinkan melanjutkan operasional',
  PERINGATAN_PERBAIKI: 'Peringatan — wajib segera diperbaiki',
  DILARANG_OPERASIONAL: 'Dilarang melanjutkan operasional',
  TILANG_DILARANG_OPERASIONAL: 'Tilang dan dilarang operasional',
};
