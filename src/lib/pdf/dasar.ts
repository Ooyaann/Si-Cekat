/**
 * Primitif bersama untuk semua dokumen PDF SI-CEKAT (pdf-lib):
 * palet, layout A4, kursor halaman, teks, logo, dan footer.
 */
import { PDFDocument, PDFFont, PDFPage, rgb, type RGB } from 'pdf-lib';
import { formatWaktu } from '../format';

export function hex(kode: string): RGB {
  const n = parseInt(kode.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

export const WARNA = {
  navyGelap: hex('#152740'),
  navy: hex('#203c56'),
  biruMuda: hex('#92bede'),
  biruPucat: hex('#e8f0f8'),
  amberLampu: hex('#f5b62e'),
  teks: hex('#1e293b'),
  redup: hex('#64748b'),
  garis: hex('#cbd5e1'),
  zebra: hex('#f4f6f9'),
  putih: rgb(1, 1, 1),
  hijau: hex('#15803d'),
  hijauBg: hex('#e7f6ec'),
  amber: hex('#b45309'),
  amberBg: hex('#fdf3d7'),
  merah: hex('#b91c1c'),
  merahBg: hex('#fdeaea'),
};

export const A4 = { lebar: 595.28, tinggi: 841.89 };
export const MARGIN = 42;
export const LEBAR_ISI = A4.lebar - MARGIN * 2;

/** Path SVG persegi membulat (koordinat lokal, y ke bawah). */
export function pathKotak(w: number, h: number, r: number): string {
  return [
    `M ${r},0 H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w},${r} V ${h - r}`,
    `A ${r} ${r} 0 0 1 ${w - r},${h} H ${r}`,
    `A ${r} ${r} 0 0 1 0,${h - r} V ${r}`,
    `A ${r} ${r} 0 0 1 ${r},0 Z`,
  ].join(' ');
}

/** Logomark bus (varian terang untuk latar navy), dianchor kiri-atas. */
export function gambarLogo(page: PDFPage, x: number, yAtas: number, ukuran: number): void {
  const s = ukuran / 48;
  const kotak = (lx: number, ly: number, w: number, h: number, r: number, warna: RGB) =>
    page.drawSvgPath(pathKotak(w * s, h * s, r * s), { x: x + lx * s, y: yAtas - ly * s, color: warna });

  kotak(10.5, 37.5, 8, 7, 2.8, WARNA.biruMuda); // roda kiri
  kotak(29.5, 37.5, 8, 7, 2.8, WARNA.biruMuda); // roda kanan
  kotak(6, 4, 36, 36, 10, WARNA.putih); // badan
  kotak(11, 10, 26, 14, 4, WARNA.navy); // kaca depan
  kotak(20, 29.6, 8, 3, 1.5, WARNA.biruPucat); // grille
  page.drawCircle({ x: x + 13.6 * s, y: yAtas - 31.1 * s, size: 2.7 * s, color: WARNA.amberLampu });
  page.drawCircle({ x: x + 34.4 * s, y: yAtas - 31.1 * s, size: 2.7 * s, color: WARNA.amberLampu });
}

/** Ganti karakter di luar jangkauan WinAnsi agar Helvetica tidak error. */
export function aman(teksMentah: string): string {
  return teksMentah.replace(/[^\x20-\x7E -ÿ–—‘’“”…·]/g, '-');
}

// ---------------------------------------------------------------------------
// Konteks dokumen (kursor y + pindah halaman otomatis)
// ---------------------------------------------------------------------------

export interface Ctx {
  doc: PDFDocument;
  page: PDFPage;
  y: number;
  font: PDFFont;
  bold: PDFFont;
  oblique: PDFFont;
}

export function halamanBaru(ctx: Ctx): void {
  ctx.page = ctx.doc.addPage([A4.lebar, A4.tinggi]);
  ctx.y = A4.tinggi - MARGIN;
}

/** Pastikan sisa ruang cukup; bila tidak, lanjut ke halaman baru. */
export function pastikan(ctx: Ctx, tinggi: number): boolean {
  if (ctx.y - tinggi < MARGIN + 26) {
    halamanBaru(ctx);
    return true;
  }
  return false;
}

export function teks(
  ctx: Ctx,
  isi: string,
  x: number,
  y: number,
  opsi: { size?: number; font?: PDFFont; color?: RGB } = {},
): void {
  ctx.page.drawText(aman(isi), {
    x,
    y,
    size: opsi.size ?? 8.5,
    font: opsi.font ?? ctx.font,
    color: opsi.color ?? WARNA.teks,
  });
}

export function teksKanan(
  ctx: Ctx,
  isi: string,
  xKanan: number,
  y: number,
  opsi: { size?: number; font?: PDFFont; color?: RGB } = {},
): void {
  const f = opsi.font ?? ctx.font;
  const size = opsi.size ?? 8.5;
  teks(ctx, isi, xKanan - f.widthOfTextAtSize(aman(isi), size), y, opsi);
}

export function bungkus(font: PDFFont, isi: string, size: number, maxLebar: number): string[] {
  const kata = aman(isi).split(/\s+/);
  const baris: string[] = [];
  let sekarang = '';
  for (const k of kata) {
    const coba = sekarang ? `${sekarang} ${k}` : k;
    if (font.widthOfTextAtSize(coba, size) > maxLebar && sekarang) {
      baris.push(sekarang);
      sekarang = k;
    } else {
      sekarang = coba;
    }
  }
  if (sekarang) baris.push(sekarang);
  return baris;
}

/** Header pita navy dengan logo + judul dokumen (dipakai halaman pertama). */
export function gambarHeaderPita(
  ctx: Ctx,
  judulKanan: string,
  nilaiKanan: string,
  subKanan: string,
): void {
  const tinggi = 74;
  const yBawah = A4.tinggi - tinggi;
  ctx.page.drawRectangle({ x: 0, y: yBawah, width: A4.lebar, height: tinggi, color: WARNA.navyGelap });

  gambarLogo(ctx.page, MARGIN, A4.tinggi - 17, 42);
  teks(ctx, 'SI-CEKAT', MARGIN + 52, A4.tinggi - 34, { size: 15, font: ctx.bold, color: WARNA.putih });
  teks(ctx, 'Sistem Informasi Cek Kelaikan Angkutan Transportasi', MARGIN + 52, A4.tinggi - 46, {
    size: 7,
    color: WARNA.biruMuda,
  });

  const xKanan = A4.lebar - MARGIN;
  teksKanan(ctx, judulKanan, xKanan, A4.tinggi - 26, { size: 7.5, font: ctx.bold, color: WARNA.biruMuda });
  teksKanan(ctx, nilaiKanan, xKanan, A4.tinggi - 42, { size: 14, font: ctx.bold, color: WARNA.putih });
  teksKanan(ctx, subKanan, xKanan, A4.tinggi - 56, { size: 8, color: WARNA.biruMuda });

  ctx.y = yBawah - 14;
}

export function gambarFooter(doc: PDFDocument, font: PDFFont, label: string): void {
  const halaman = doc.getPages();
  halaman.forEach((page, i) => {
    page.drawLine({
      start: { x: MARGIN, y: 34 },
      end: { x: A4.lebar - MARGIN, y: 34 },
      thickness: 0.5,
      color: WARNA.garis,
    });
    page.drawText(aman(`Dokumen dibuat otomatis oleh SI-CEKAT · ${label} · dicetak ${formatWaktu(new Date())}`), {
      x: MARGIN,
      y: 24,
      size: 6.5,
      font,
      color: WARNA.redup,
    });
    const nomorHalaman = `Halaman ${i + 1} dari ${halaman.length}`;
    page.drawText(nomorHalaman, {
      x: A4.lebar - MARGIN - font.widthOfTextAtSize(nomorHalaman, 6.5),
      y: 24,
      size: 6.5,
      font,
      color: WARNA.redup,
    });
  });
}
