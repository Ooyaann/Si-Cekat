import { format, formatDistanceToNow } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

/** Format tanggal & label yang dipakai konsisten di seluruh UI dan ekspor. */

export function formatTanggal(value: string | Date | null | undefined): string {
  if (!value) return '-';
  return format(new Date(value), 'd MMM yyyy', { locale: localeId });
}

export function formatTanggalLengkap(value: string | Date | null | undefined): string {
  if (!value) return '-';
  return format(new Date(value), 'EEEE, d MMMM yyyy', { locale: localeId });
}

export function formatWaktu(value: string | Date | null | undefined): string {
  if (!value) return '-';
  return format(new Date(value), 'd MMM yyyy, HH.mm', { locale: localeId });
}

export function formatRelatif(value: string | Date): string {
  return formatDistanceToNow(new Date(value), { addSuffix: true, locale: localeId });
}

export function formatDurasi(detik: number): string {
  const menit = Math.floor(detik / 60);
  const sisa = detik % 60;
  if (menit === 0) return `${sisa} dtk`;
  return `${menit} mnt ${sisa} dtk`;
}

/** Nilai input date (yyyy-MM-dd) dari Date/string ISO. */
export function keInputDate(value: string | Date | null | undefined): string {
  if (!value) return '';
  return format(new Date(value), 'yyyy-MM-dd');
}

// ---------------------------------------------------------------------------
// Label enum
// ---------------------------------------------------------------------------

export const LABEL_STATUS_INSPEKSI: Record<string, string> = {
  LAYAK: 'Layak Jalan',
  PERINGATAN: 'Peringatan',
  TIDAK_LAYAK: 'Tidak Layak',
};

export const LABEL_SANKSI: Record<string, string> = {
  DIIJINKAN_OPERASIONAL: 'Diijinkan melanjutkan operasional',
  PERINGATAN_PERBAIKI: 'Peringatan — wajib segera diperbaiki',
  DILARANG_OPERASIONAL: 'Dilarang melanjutkan operasional',
  TILANG_DILARANG_OPERASIONAL: 'Tilang dan dilarang operasional',
};

export const LABEL_JENIS_DOKUMEN: Record<string, string> = {
  STUK: 'Kartu Uji / STUK',
  KP_REGULER: 'KP Reguler',
  KP_CADANGAN: 'KP Cadangan',
  ASURANSI: 'Asuransi',
};

export const LABEL_JENIS_ANGKUTAN: Record<string, string> = {
  AKAP: 'AKAP',
  AKDP: 'AKDP',
  PARIWISATA: 'Pariwisata',
};

export const LABEL_LOKASI_TIPE: Record<string, string> = {
  POOL: 'Pool',
  TERMINAL: 'Terminal',
  LAINNYA: 'Lainnya',
};

export const LABEL_STATUS_DOKUMEN: Record<string, string> = {
  AKTIF: 'Aktif',
  SEGERA_HABIS: 'Segera Habis',
  KEDALUWARSA: 'Kedaluwarsa',
  BELUM_DIISI: 'Belum Diisi',
};
