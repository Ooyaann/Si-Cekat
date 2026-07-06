/**
 * Koordinat overlay data ke PDF template formulir resmi.
 * Origin PDF di KIRI BAWAH; kertas Folio/F4 609.6 x 935.52 pt.
 * Kalibrasi diwarisi dari prototype (sudah dicocokkan dengan
 * public/templates/formulir_inspeksi_keselamatan.pdf) — jangan ubah tanpa
 * mencetak ulang hasilnya.
 */

export interface KoordinatItem {
  y: number;
  x_ok: number;
  x_gagal: number;
  /** Seksi I: kolom "Tidak ada" */
  x_gagal2?: number;
  /** Seksi I: kolom "Tidak sesuai fisik" */
  x_gagal3?: number;
  x_gagal_kanan?: number;
  x_gagal_kiri?: number;
}

export const PDF_HEADER = {
  hariTanggal: { x: 168, y: 844, size: 9 },
  lokasi: {
    terminal: { x: 171, y: 830, size: 10 },
    pool: { x: 233, y: 830, size: 10 },
    lainnya: { x: 281, y: 830, size: 10 },
  },
  namaLokasi: { x: 168, y: 816, size: 9 },
  namaPengemudi: { x: 168, y: 802, size: 9 },
  umur: { x: 168, y: 788, size: 9 },
  namaPO: { x: 440, y: 844, size: 9 },
  nomorKendaraan: { x: 438, y: 830, size: 7.5 },
  sifat: {
    reguler: { x: 485, y: 830 },
    cadangan: { x: 535, y: 830 },
  },
  nomorSTUK: { x: 440, y: 816, size: 9 },
  jenisTrayek: {
    akap: { x: 379, y: 802, size: 10 },
    akdp: { x: 425, y: 802, size: 10 },
    pariwisata: { x: 469, y: 802, size: 10 },
  },
  trayek: { x: 440, y: 788, size: 9 },
} as const;

export const PDF_ITEMS: Record<string, KoordinatItem> = {
  // === SEKSI I - UNSUR ADMINISTRASI ===
  'ADM-001': { y: 738, x_ok: 214, x_gagal: 349, x_gagal2: 404, x_gagal3: 458 },
  'ADM-002': { y: 724, x_ok: 214, x_gagal: 349, x_gagal2: 404, x_gagal3: 458 },
  'ADM-003': { y: 710, x_ok: 214, x_gagal: 349, x_gagal2: 404, x_gagal3: 458 },
  'ADM-004': { y: 696, x_ok: 214, x_gagal: 349 },

  // === SEKSI II - UNSUR TEKNIS UTAMA ===
  'TU-A-001a': { y: 612, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-A-001b': { y: 598, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-A-002a': { y: 570, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-A-002b': { y: 556, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-A-003': { y: 542, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-A-004': { y: 528, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-B-005': { y: 500, x_ok: 214, x_gagal: 349 },
  'TU-B-006': { y: 486, x_ok: 214, x_gagal: 349 },
  'TU-C-007': { y: 458, x_ok: 214, x_gagal: 349 },
  'TU-D-008a': { y: 430, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-D-008b': { y: 416, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TU-E-009': { y: 388, x_ok: 214, x_gagal: 349 },

  // === SEKSI III - UNSUR TEKNIS PENUNJANG ===
  'TP-A-010': { y: 310, x_ok: 214, x_gagal: 349 },
  'TP-B-011a': { y: 282, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TP-B-011b': { y: 268, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
  'TP-C-012': { y: 240, x_ok: 214, x_gagal: 349 },
  'TP-C-013': { y: 226, x_ok: 214, x_gagal: 349 },
  'TP-C-014': { y: 212, x_ok: 214, x_gagal: 349 },
  'TP-D-015': { y: 184, x_ok: 214, x_gagal: 349 },
  'TP-E-016': { y: 156, x_ok: 214, x_gagal: 349 },
  'TP-E-017': { y: 142, x_ok: 214, x_gagal: 349 },
  'TP-E-018': { y: 128, x_ok: 214, x_gagal: 349 },
  'TP-E-019': { y: 114, x_ok: 214, x_gagal: 349 },
  'TP-E-020': { y: 100, x_ok: 214, x_gagal: 349 },
  'TP-F-021': { y: 72, x_ok: 214, x_gagal: 349 },
  'TP-F-022': { y: 58, x_ok: 214, x_gagal: 349 },
  'TP-F-023': { y: 44, x_ok: 214, x_gagal: 349 },
};

export const PDF_KESIMPULAN = {
  layakJalan: { x: 56, y: 120, size: 12 },
  tidakLayakJalan: { x: 217, y: 120, size: 12 },
  diijinkanOperasi: { x: 56, y: 106, size: 10 },
  tilangDilarang: { x: 217, y: 106, size: 10 },
  peringatanPerbaiki: { x: 56, y: 92, size: 10 },
  dilarangOperasi: { x: 217, y: 92, size: 10 },
  catatan: { x: 360, y: 108, size: 8, maxWidth: 220 },
} as const;

export const PDF_TTD = {
  pengemudi: { x: 232, y: 38, width: 72, height: 24 },
  namaPengemudi: { x: 272, y: 32, size: 7 },
} as const;
