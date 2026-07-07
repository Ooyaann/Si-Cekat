/**
 * Rekap PDF berkala: ringkasan statistik periode + armada paling bermasalah +
 * tabel seluruh inspeksi pada rentang filter. Dipakai dari halaman Laporan
 * Berkala dengan data yang sama seperti ekspor Excel/CSV.
 */
import { PDFDocument, StandardFonts } from 'pdf-lib';
import type { RekapRowDto } from '../types';
import { LABEL_STATUS_INSPEKSI, formatTanggal, formatWaktu } from '../format';
import {
  A4,
  LEBAR_ISI,
  MARGIN,
  WARNA,
  bungkus,
  gambarFooter,
  gambarHeaderPita,
  pastikan,
  pathKotak,
  teks,
  teksKanan,
  type Ctx,
} from './dasar';

const WARNA_STATUS = {
  LAYAK: { warna: WARNA.hijau, bg: WARNA.hijauBg },
  PERINGATAN: { warna: WARNA.amber, bg: WARNA.amberBg },
  TIDAK_LAYAK: { warna: WARNA.merah, bg: WARNA.merahBg },
} as const;

function gambarRingkasan(ctx: Ctx, rows: RekapRowDto[]): void {
  const total = rows.length;
  const layak = rows.filter((r) => r.statusFinal === 'LAYAK').length;
  const peringatan = rows.filter((r) => r.statusFinal === 'PERINGATAN').length;
  const tidakLayak = rows.filter((r) => r.statusFinal === 'TIDAK_LAYAK').length;
  const rataSkor = total > 0 ? Math.round(rows.reduce((a, r) => a + r.skorPersen, 0) / total) : 0;

  const kartu: { label: string; nilai: string; warna?: typeof WARNA.hijau }[] = [
    { label: 'TOTAL INSPEKSI', nilai: String(total) },
    { label: 'LAYAK JALAN', nilai: String(layak), warna: WARNA.hijau },
    { label: 'PERINGATAN', nilai: String(peringatan), warna: WARNA.amber },
    { label: 'TIDAK LAYAK', nilai: String(tidakLayak), warna: WARNA.merah },
    { label: 'RATA-RATA SKOR', nilai: `${rataSkor}%` },
  ];

  const gap = 8;
  const lebar = (LEBAR_ISI - gap * (kartu.length - 1)) / kartu.length;
  const tinggi = 46;

  kartu.forEach((k, i) => {
    const x = MARGIN + i * (lebar + gap);
    ctx.page.drawSvgPath(pathKotak(lebar, tinggi, 6), {
      x,
      y: ctx.y,
      borderColor: WARNA.garis,
      borderWidth: 0.8,
    });
    teks(ctx, k.label, x + 10, ctx.y - 15, { size: 6, font: ctx.bold, color: WARNA.redup });
    teks(ctx, k.nilai, x + 10, ctx.y - 34, { size: 15, font: ctx.bold, color: k.warna ?? WARNA.teks });
  });

  ctx.y -= tinggi + 14;
}

function gambarArmadaBermasalah(ctx: Ctx, rows: RekapRowDto[]): void {
  const perArmada = new Map<string, { namaPO: string; jumlah: number }>();
  for (const row of rows) {
    if (row.statusFinal === 'LAYAK') continue;
    const entry = perArmada.get(row.kendaraan.nomorPolisi) ?? { namaPO: row.kendaraan.namaPO, jumlah: 0 };
    entry.jumlah++;
    perArmada.set(row.kendaraan.nomorPolisi, entry);
  }
  const teratas = Array.from(perArmada.entries())
    .sort((a, b) => b[1].jumlah - a[1].jumlah)
    .slice(0, 5);
  if (teratas.length === 0) return;

  const tinggi = 26 + teratas.length * 13;
  pastikan(ctx, tinggi + 10);
  ctx.page.drawSvgPath(pathKotak(LEBAR_ISI, tinggi, 6), {
    x: MARGIN,
    y: ctx.y,
    borderColor: WARNA.garis,
    borderWidth: 0.8,
  });
  teks(ctx, 'ARMADA PALING BERMASALAH PADA PERIODE INI', MARGIN + 12, ctx.y - 16, {
    size: 7,
    font: ctx.bold,
    color: WARNA.redup,
  });
  teratas.forEach(([plat, info], i) => {
    const yBaris = ctx.y - 30 - i * 13;
    teks(ctx, `${i + 1}. ${plat}`, MARGIN + 12, yBaris, { size: 8, font: ctx.bold });
    teks(ctx, info.namaPO, MARGIN + 130, yBaris, { size: 8, color: WARNA.redup });
    teksKanan(ctx, `${info.jumlah} inspeksi bermasalah`, MARGIN + LEBAR_ISI - 12, yBaris, {
      size: 8,
      color: WARNA.merah,
      font: ctx.bold,
    });
  });

  ctx.y -= tinggi + 14;
}

// Kolom tabel daftar inspeksi
const KOLOM = { no: 22, tanggal: 58, nomor: 92, supir: 96, skor: 36, status: 72 };
const LEBAR_KENDARAAN = LEBAR_ISI - KOLOM.no - KOLOM.tanggal - KOLOM.nomor - KOLOM.supir - KOLOM.skor - KOLOM.status;

function gambarHeaderKolom(ctx: Ctx): void {
  const h = 14;
  ctx.page.drawRectangle({ x: MARGIN, y: ctx.y - h, width: LEBAR_ISI, height: h, color: WARNA.zebra });
  const yT = ctx.y - h + 4.5;
  let x = MARGIN + 4;
  const kolom: [string, number][] = [
    ['NO', KOLOM.no],
    ['TANGGAL', KOLOM.tanggal],
    ['NOMOR RC', KOLOM.nomor],
    ['KENDARAAN', LEBAR_KENDARAAN],
    ['SUPIR', KOLOM.supir],
    ['SKOR', KOLOM.skor],
    ['STATUS', KOLOM.status],
  ];
  for (const [label, lebar] of kolom) {
    teks(ctx, label, x, yT, { size: 6.5, font: ctx.bold, color: WARNA.redup });
    x += lebar;
  }
  ctx.y -= h;
}

function gambarTabelInspeksi(ctx: Ctx, rows: RekapRowDto[]): void {
  pastikan(ctx, 17 + 14 + 16);
  ctx.page.drawRectangle({ x: MARGIN, y: ctx.y - 17, width: LEBAR_ISI, height: 17, color: WARNA.navy });
  teks(ctx, 'DAFTAR INSPEKSI', MARGIN + 6, ctx.y - 12.5, { size: 8, font: ctx.bold, color: WARNA.putih });
  teksKanan(ctx, `${rows.length} inspeksi`, MARGIN + LEBAR_ISI - 6, ctx.y - 12.5, {
    size: 7,
    color: WARNA.biruMuda,
  });
  ctx.y -= 17;
  gambarHeaderKolom(ctx);

  rows.forEach((row, i) => {
    const h = 15;
    if (pastikan(ctx, h)) gambarHeaderKolom(ctx);

    if (i % 2 === 1) {
      ctx.page.drawRectangle({ x: MARGIN, y: ctx.y - h, width: LEBAR_ISI, height: h, color: WARNA.zebra });
    }
    const yT = ctx.y - h + 4.8;
    let x = MARGIN + 4;
    teks(ctx, String(i + 1), x, yT, { size: 7.5, color: WARNA.redup });
    x += KOLOM.no;
    teks(ctx, formatTanggal(row.tanggal), x, yT, { size: 7.5 });
    x += KOLOM.tanggal;
    teks(ctx, row.nomor, x, yT, { size: 7 });
    x += KOLOM.nomor;
    teks(
      ctx,
      bungkus(ctx.font, `${row.kendaraan.nomorPolisi} · ${row.kendaraan.namaPO}`, 7.5, LEBAR_KENDARAAN - 8)[0] ?? '',
      x,
      yT,
      { size: 7.5 },
    );
    x += LEBAR_KENDARAAN;
    teks(ctx, bungkus(ctx.font, row.supir.user.nama, 7.5, KOLOM.supir - 8)[0] ?? '', x, yT, { size: 7.5 });
    x += KOLOM.supir;
    teks(ctx, `${row.skorPersen}%`, x, yT, { size: 7.5, font: ctx.bold });
    x += KOLOM.skor;
    const status = WARNA_STATUS[row.statusFinal];
    teks(ctx, LABEL_STATUS_INSPEKSI[row.statusFinal] ?? row.statusFinal, x, yT, {
      size: 7.5,
      font: ctx.bold,
      color: status.warna,
    });
    ctx.y -= h;
  });
}

/** Bangun rekap PDF berkala. Pure — bisa dipakai di browser & Node. */
export async function buatPdfRekap(rows: RekapRowDto[], periodeLabel: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Rekap Laporan Berkala — ${periodeLabel}`);
  doc.setAuthor('SI-CEKAT');

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const oblique = await doc.embedFont(StandardFonts.HelveticaOblique);

  const ctx: Ctx = { doc, page: doc.addPage([A4.lebar, A4.tinggi]), y: A4.tinggi, font, bold, oblique };

  gambarHeaderPita(ctx, 'REKAP LAPORAN BERKALA RAMP CHECK', periodeLabel, `dicetak ${formatWaktu(new Date())}`);
  gambarRingkasan(ctx, rows);
  gambarArmadaBermasalah(ctx, rows);
  gambarTabelInspeksi(ctx, rows);

  gambarFooter(doc, font, `Rekap ${periodeLabel}`);
  return doc.save();
}

/** Unduh rekap PDF di browser. */
export async function unduhPdfRekap(rows: RekapRowDto[], periodeLabel: string): Promise<void> {
  const bytes = await buatPdfRekap(rows, periodeLabel);
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SI-CEKAT_Rekap_${periodeLabel.replace(/[^\w-]+/g, '_')}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
