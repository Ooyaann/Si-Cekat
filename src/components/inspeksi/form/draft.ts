'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SEKSI_UJI, type SeksiKode, type ItemUji } from '@/lib/inspeksi/form-items';

/**
 * Draft form inspeksi milik supir — autosave ke localStorage supaya isian
 * tidak hilang saat aplikasi tertutup di lapangan. (Hanya DRAFT yang boleh
 * hidup di localStorage; hasil final selalu dikirim ke server.)
 */

export interface IsianItem {
  kondisi?: string;
  /** toggle_lr: true = sisi baik, false = sisi bermasalah */
  detailKanan?: boolean;
  detailKiri?: boolean;
  /** radio_sim: golongan SIM yang dibawa */
  keterangan?: string;
}

export interface DraftInspeksi {
  langkah: number;
  kendaraanId: string;
  lokasiTipe: 'POOL' | 'TERMINAL' | 'LAINNYA';
  lokasiNama: string;
  catatan: string;
  tandaTangan: string | null;
  waktuMulai: string; // ISO — dicatat saat draft pertama dibuat
  isian: Record<string, IsianItem>;
}

export const KUNCI_DRAFT = 'sicekat_draft_inspeksi_v2';

/** Apakah ada draft berisi isian yang tersimpan di perangkat ini. */
export function adaDraftTersimpan(): boolean {
  try {
    const raw = localStorage.getItem(KUNCI_DRAFT);
    if (!raw) return false;
    const draft = JSON.parse(raw) as DraftInspeksi;
    return draft.langkah > 1 || !!draft.kendaraanId || Object.keys(draft.isian ?? {}).length > 0;
  } catch {
    return false;
  }
}

export function hapusDraftTersimpan(): void {
  localStorage.removeItem(KUNCI_DRAFT);
}

function draftBaru(): DraftInspeksi {
  return {
    langkah: 1,
    kendaraanId: '',
    lokasiTipe: 'POOL',
    lokasiNama: '',
    catatan: '',
    tandaTangan: null,
    waktuMulai: new Date().toISOString(),
    isian: {},
  };
}

export function useDraftInspeksi() {
  const [draft, setDraft] = useState<DraftInspeksi>(draftBaru);
  const [siap, setSiap] = useState(false);
  const dimuat = useRef(false);

  // Muat draft tersimpan sekali di client (hindari mismatch SSR)
  useEffect(() => {
    if (dimuat.current) return;
    dimuat.current = true;
    try {
      const tersimpan = localStorage.getItem(KUNCI_DRAFT);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan) as DraftInspeksi;
        if (parsed && typeof parsed.langkah === 'number') setDraft(parsed);
      }
    } catch {
      // draft korup — mulai dari awal
    }
    setSiap(true);
  }, []);

  // Autosave setiap perubahan
  useEffect(() => {
    if (!siap) return;
    localStorage.setItem(KUNCI_DRAFT, JSON.stringify(draft));
  }, [draft, siap]);

  const ubah = useCallback((patch: Partial<DraftInspeksi>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const ubahIsian = useCallback((kode: string, patch: IsianItem | undefined) => {
    setDraft((prev) => {
      const isian = { ...prev.isian };
      if (patch === undefined) delete isian[kode];
      else isian[kode] = { ...isian[kode], ...patch };
      return { ...prev, isian };
    });
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(KUNCI_DRAFT);
    setDraft(draftBaru());
  }, []);

  return { draft, siap, ubah, ubahIsian, reset };
}

// ---------------------------------------------------------------------------
// Validasi per langkah
// ---------------------------------------------------------------------------

/** Item pada satu seksi yang belum terisi lengkap/benar. */
export function itemBelumLengkap(seksi: SeksiKode, draft: DraftInspeksi): ItemUji[] {
  const seksiDef = SEKSI_UJI.find((s) => s.kode === seksi)!;
  return seksiDef.kelompok.flatMap((kel) =>
    kel.items.filter((item) => {
      const isian = draft.isian[item.kode];
      if (!isian?.kondisi) return true;
      // Gagal pada item kanan/kiri wajib menandai minimal satu sisi bermasalah
      if (item.tipe === 'toggle_lr' && isian.kondisi === 'fail') {
        return isian.detailKanan !== false && isian.detailKiri !== false;
      }
      return false;
    }),
  );
}

export function bisaLanjut(langkah: number, draft: DraftInspeksi): boolean {
  switch (langkah) {
    case 1:
      return draft.kendaraanId !== '' && draft.lokasiNama.trim().length >= 2;
    case 2:
      return itemBelumLengkap('I', draft).length === 0;
    case 3:
      return itemBelumLengkap('II', draft).length === 0;
    case 4:
      return itemBelumLengkap('III', draft).length === 0;
    case 5:
      return draft.tandaTangan !== null;
    default:
      return true;
  }
}
