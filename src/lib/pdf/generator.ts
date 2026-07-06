/**
 * Generator PDF laporan inspeksi — dokumen dirancang dari nol dengan pdf-lib
 * (bukan overlay di atas scan formulir): header bermerek, banner status
 * berwarna, tabel 31 parameter per seksi, catatan, tanda tangan, dan footer
 * bernomor halaman. Ukuran A4, otomatis pindah halaman.
 */
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb, type RGB } from 'pdf-lib';
import type { InspeksiDetailDto, InspeksiItemDto } from '../types';
import { SEKSI_UJI, type ItemUji } from '../inspeksi/form-items';
import {
  LABEL_JENIS_ANGKUTAN,
  LABEL_LOKASI_TIPE,
  LABEL_SANKSI,
  formatDurasi,
  formatTanggalLengkap,
  formatWaktu,
} from '../format';

// ---------------------------------------------------------------------------
// Palet & konstanta layout
// ---------------------------------------------------------------------------

function hex(kode: string): RGB {
  const n = parseInt(kode.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

const WARNA = {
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

const A4 = { lebar: 595.28, tinggi: 841.89 };
const MARGIN = 42;
const LEBAR_ISI = A4.lebar - MARGIN * 2;

// ---------------------------------------------------------------------------
// Util gambar
// ---------------------------------------------------------------------------

/** Path SVG persegi membulat (koordinat lokal, y ke bawah). */
function pathKotak(w: number, h: number, r: number): string {
  return [
    `M ${r},0 H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w},${r} V ${h - r}`,
    `A ${r} ${r} 0 0 1 ${w - r},${h} H ${r}`,
    `A ${r} ${r} 0 0 1 0,${h - r} V ${r}`,
    `A ${r} ${r} 0 0 1 ${r},0 Z`,
  ].join(' ');
}

/** Logomark bus (varian terang untuk latar navy), dianchor kiri-atas. */
function gambarLogo(page: PDFPage, x: number, yAtas: number, ukuran: number): void {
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
function aman(teks: string): string {
  return teks.replace(/[^\x20-\x7E -ÿ–—‘’“”…·]/g, '-');
}

// ---------------------------------------------------------------------------
// Konteks dokumen (kursor y + pindah halaman otomatis)
// ---------------------------------------------------------------------------

interface Ctx {
  doc: PDFDocument;
  page: PDFPage;
  y: number;
  font: PDFFont;
  bold: PDFFont;
  oblique: PDFFont;
}

function halamanBaru(ctx: Ctx): void {
  ctx.page = ctx.doc.addPage([A4.lebar, A4.tinggi]);
  ctx.y = A4.tinggi - MARGIN;
}

/** Pastikan sisa ruang cukup; bila tidak, lanjut ke halaman baru. */
function pastikan(ctx: Ctx, tinggi: number): void {
  if (ctx.y - tinggi < MARGIN + 26) halamanBaru(ctx);
}

function teks(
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

function teksKanan(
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

function bungkus(font: PDFFont, isi: string, size: number, maxLebar: number): string[] {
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

// ---------------------------------------------------------------------------
// Bagian-bagian dokumen
// ---------------------------------------------------------------------------

function gambarHeader(ctx: Ctx, data: InspeksiDetailDto): void {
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
  teksKanan(ctx, 'LAPORAN INSPEKSI KESELAMATAN (RAMP CHECK)', xKanan, A4.tinggi - 26, {
    size: 7.5,
    font: ctx.bold,
    color: WARNA.biruMuda,
  });
  teksKanan(ctx, data.nomor, xKanan, A4.tinggi - 42, { size: 14, font: ctx.bold, color: WARNA.putih });
  teksKanan(ctx, formatTanggalLengkap(data.tanggal), xKanan, A4.tinggi - 56, { size: 8, color: WARNA.biruMuda });

  ctx.y = yBawah - 14;
}

function gambarBannerStatus(ctx: Ctx, data: InspeksiDetailDto): void {
  const info = {
    LAYAK: { label: 'LAYAK JALAN', warna: WARNA.hijau, bg: WARNA.hijauBg },
    PERINGATAN: { label: 'PERINGATAN', warna: WARNA.amber, bg: WARNA.amberBg },
    TIDAK_LAYAK: { label: 'TIDAK LAYAK JALAN', warna: WARNA.merah, bg: WARNA.merahBg },
  }[data.statusFinal];

  const tinggi = 44;
  const yBawah = ctx.y - tinggi;
  ctx.page.drawSvgPath(pathKotak(LEBAR_ISI, tinggi, 6), { x: MARGIN, y: ctx.y, color: info.bg });
  ctx.page.drawRectangle({ x: MARGIN, y: yBawah + 6, width: 3.5, height: tinggi - 12, color: info.warna });

  teks(ctx, 'STATUS KELAIKAN', MARGIN + 14, ctx.y - 15, { size: 6.5, font: ctx.bold, color: WARNA.redup });
  teks(ctx, info.label, MARGIN + 14, ctx.y - 32, { size: 15, font: ctx.bold, color: info.warna });

  // Skor di tengah
  const xSkor = MARGIN + LEBAR_ISI * 0.47;
  teks(ctx, 'SKOR KEPATUHAN', xSkor, ctx.y - 15, { size: 6.5, font: ctx.bold, color: WARNA.redup });
  teks(ctx, `${data.skorPersen}%`, xSkor, ctx.y - 33, { size: 16, font: ctx.bold, color: info.warna });

  // Sanksi di kanan
  const xSanksi = MARGIN + LEBAR_ISI * 0.66;
  teks(ctx, 'TINDAKAN / SANKSI', xSanksi, ctx.y - 15, { size: 6.5, font: ctx.bold, color: WARNA.redup });
  const barisSanksi = bungkus(ctx.font, LABEL_SANKSI[data.sanksi] ?? data.sanksi, 8, LEBAR_ISI * 0.34 - 14);
  barisSanksi.slice(0, 2).forEach((b, i) => teks(ctx, b, xSanksi, ctx.y - 27 - i * 10, { size: 8 }));

  ctx.y = yBawah - 12;
}

function gambarKotakInfo(
  ctx: Ctx,
  judul: string,
  baris: [string, string][],
  x: number,
  lebar: number,
  tinggi: number,
): void {
  ctx.page.drawSvgPath(pathKotak(lebar, tinggi, 6), {
    x,
    y: ctx.y,
    borderColor: WARNA.garis,
    borderWidth: 0.8,
  });
  teks(ctx, judul.toUpperCase(), x + 12, ctx.y - 16, { size: 7, font: ctx.bold, color: WARNA.redup });

  baris.forEach(([label, nilai], i) => {
    const yBaris = ctx.y - 30 - i * 13;
    teks(ctx, label, x + 12, yBaris, { size: 8, color: WARNA.redup });
    const nilaiAman = bungkus(ctx.bold, nilai, 8, lebar - 100)[0] ?? '';
    teksKanan(ctx, nilaiAman, x + lebar - 12, yBaris, { size: 8, font: ctx.bold });
  });
}

function gambarInfo(ctx: Ctx, data: InspeksiDetailDto): void {
  const stuk = data.kendaraan.dokumen.find((d) => d.jenis === 'STUK');
  const kiri: [string, string][] = [
    ['Nomor Polisi', data.kendaraan.nomorPolisi],
    ['Perusahaan Otobus', data.kendaraan.namaPO],
    ['Merk / Model', `${data.kendaraan.merk} ${data.kendaraan.model} (${data.kendaraan.tahun})`],
    ['Jenis Angkutan', LABEL_JENIS_ANGKUTAN[data.snapshotJenisAngkutan] ?? data.snapshotJenisAngkutan],
    ['Trayek', data.snapshotTrayek ?? '-'],
    ['Nomor Uji / STUK', stuk?.nomor ?? '-'],
  ];
  const kanan: [string, string][] = [
    ['Pengemudi', `${data.supir.user.nama} (${data.supir.kode})`],
    ['Nomor SIM', `${data.supir.nomorSIM} · ${data.supir.tipeSIM}`],
    ['Lokasi Pemeriksaan', `${LABEL_LOKASI_TIPE[data.lokasiTipe]} — ${data.lokasiNama}`],
    ['Waktu Kirim', formatWaktu(data.waktuSubmit)],
    ['Durasi Pengisian', formatDurasi(data.durasiDetik)],
    ['Kapasitas', `${data.kendaraan.kapasitas} kursi`],
  ];

  const tinggi = 30 + kiri.length * 13;
  const lebarKotak = (LEBAR_ISI - 10) / 2;
  gambarKotakInfo(ctx, 'Kendaraan', kiri, MARGIN, lebarKotak, tinggi);
  gambarKotakInfo(ctx, 'Pelaksanaan & Pengemudi', kanan, MARGIN + lebarKotak + 10, lebarKotak, tinggi);
  ctx.y -= tinggi + 14;
}

// Kolom tabel parameter
const KOLOM = { no: 22, kode: 58, hasil: 62, ket: 118 };
const LEBAR_PARAM = LEBAR_ISI - KOLOM.no - KOLOM.kode - KOLOM.hasil - KOLOM.ket;

function gambarHeaderKolom(ctx: Ctx): void {
  const h = 14;
  ctx.page.drawRectangle({ x: MARGIN, y: ctx.y - h, width: LEBAR_ISI, height: h, color: WARNA.zebra });
  const yT = ctx.y - h + 4.5;
  teks(ctx, 'NO', MARGIN + 4, yT, { size: 6.5, font: ctx.bold, color: WARNA.redup });
  teks(ctx, 'PARAMETER UJI', MARGIN + KOLOM.no + 4, yT, { size: 6.5, font: ctx.bold, color: WARNA.redup });
  teks(ctx, 'KODE', MARGIN + KOLOM.no + LEBAR_PARAM + 4, yT, { size: 6.5, font: ctx.bold, color: WARNA.redup });
  teks(ctx, 'HASIL', MARGIN + KOLOM.no + LEBAR_PARAM + KOLOM.kode + 4, yT, {
    size: 6.5,
    font: ctx.bold,
    color: WARNA.redup,
  });
  teks(ctx, 'KETERANGAN', MARGIN + KOLOM.no + LEBAR_PARAM + KOLOM.kode + KOLOM.hasil + 4, yT, {
    size: 6.5,
    font: ctx.bold,
    color: WARNA.redup,
  });
  ctx.y -= h;
}

function keteranganItem(master: ItemUji, isian: InspeksiItemDto | undefined): string {
  if (!isian) return 'Tidak diisi';
  if (isian.ok) return isian.keterangan ?? '';
  if (master.tipe === 'radio_status' || master.tipe === 'radio_sim') {
    return isian.kondisi === 'tidak_ada' ? 'Dokumen tidak ada' : 'Dokumen tidak berlaku';
  }
  const sisi: string[] = [];
  if (isian.detailKanan === false) sisi.push('kanan');
  if (isian.detailKiri === false) sisi.push('kiri');
  if (sisi.length > 0) return `Sisi ${sisi.join(' & ')} bermasalah`;
  return master.failLabel ?? 'Bermasalah';
}

function gambarTabelParameter(ctx: Ctx, data: InspeksiDetailDto): void {
  const isianByKode = new Map(data.items.map((item) => [item.itemKode, item]));
  let nomor = 0;

  for (const seksi of SEKSI_UJI) {
    const jumlahItem = seksi.kelompok.reduce((total, kel) => total + kel.items.length, 0);

    // Bar judul seksi
    pastikan(ctx, 18 + 14 + 16);
    ctx.page.drawRectangle({ x: MARGIN, y: ctx.y - 17, width: LEBAR_ISI, height: 17, color: WARNA.navy });
    teks(ctx, `SEKSI ${seksi.kode} — ${seksi.judul.toUpperCase()}`, MARGIN + 6, ctx.y - 12.5, {
      size: 8,
      font: ctx.bold,
      color: WARNA.putih,
    });
    teksKanan(ctx, `${jumlahItem} parameter`, MARGIN + LEBAR_ISI - 6, ctx.y - 12.5, {
      size: 7,
      color: WARNA.biruMuda,
    });
    ctx.y -= 17;
    gambarHeaderKolom(ctx);

    for (const kelompok of seksi.kelompok) {
      // Sub-judul kelompok (dilewati bila seksi hanya punya satu kelompok)
      if (seksi.kelompok.length > 1) {
        pastikan(ctx, 12 + 15);
        teks(ctx, `${kelompok.kode}. ${kelompok.judul}`, MARGIN + KOLOM.no + 4, ctx.y - 9.5, {
          size: 7,
          font: ctx.oblique,
          color: WARNA.redup,
        });
        ctx.y -= 12;
      }

      for (const master of kelompok.items) {
        nomor++;
        const isian = isianByKode.get(master.kode);
        const h = 14.5;
        pastikan(ctx, h);

        if (nomor % 2 === 0) {
          ctx.page.drawRectangle({ x: MARGIN, y: ctx.y - h, width: LEBAR_ISI, height: h, color: WARNA.zebra });
        }
        const yT = ctx.y - h + 4.5;
        teks(ctx, String(nomor), MARGIN + 4, yT, { size: 7.5, color: WARNA.redup });
        teks(ctx, bungkus(ctx.font, master.label, 8, LEBAR_PARAM - 8)[0] ?? '', MARGIN + KOLOM.no + 4, yT, {
          size: 8,
        });
        teks(ctx, master.kode, MARGIN + KOLOM.no + LEBAR_PARAM + 4, yT, { size: 7, color: WARNA.redup });

        const xHasil = MARGIN + KOLOM.no + LEBAR_PARAM + KOLOM.kode + 4;
        if (!isian) {
          teks(ctx, '-', xHasil, yT, { size: 8, color: WARNA.redup });
        } else if (isian.ok) {
          teks(ctx, 'BAIK', xHasil, yT, { size: 7.5, font: ctx.bold, color: WARNA.hijau });
        } else {
          teks(ctx, 'BERMASALAH', xHasil, yT, { size: 7.5, font: ctx.bold, color: WARNA.merah });
        }

        const ket = keteranganItem(master, isian);
        teks(
          ctx,
          bungkus(ctx.font, ket, 7, KOLOM.ket - 8)[0] ?? '',
          MARGIN + KOLOM.no + LEBAR_PARAM + KOLOM.kode + KOLOM.hasil + 4,
          yT,
          { size: 7, color: isian && !isian.ok ? WARNA.merah : WARNA.redup },
        );
        ctx.y -= h;
      }
    }
    ctx.y -= 10;
  }
}

function gambarCatatanDanTtd(ctx: Ctx, data: InspeksiDetailDto): void {
  const lebarKiri = LEBAR_ISI - 190;
  const barisCatatan = bungkus(ctx.font, data.catatan || 'Tidak ada catatan.', 8, lebarKiri - 24);
  const tinggiCatatan = Math.max(72, 30 + barisCatatan.length * 11);
  const tinggiTtd = 96;
  const tinggi = Math.max(tinggiCatatan, tinggiTtd);
  pastikan(ctx, tinggi + 8);

  // Kotak catatan
  ctx.page.drawSvgPath(pathKotak(lebarKiri, tinggi, 6), {
    x: MARGIN,
    y: ctx.y,
    borderColor: WARNA.garis,
    borderWidth: 0.8,
  });
  teks(ctx, 'CATATAN PENGEMUDI', MARGIN + 12, ctx.y - 16, { size: 7, font: ctx.bold, color: WARNA.redup });
  barisCatatan.slice(0, 8).forEach((b, i) => teks(ctx, b, MARGIN + 12, ctx.y - 30 - i * 11, { size: 8 }));

  // Kotak tanda tangan
  const xTtd = MARGIN + lebarKiri + 10;
  const lebarTtd = LEBAR_ISI - lebarKiri - 10;
  ctx.page.drawSvgPath(pathKotak(lebarTtd, tinggi, 6), {
    x: xTtd,
    y: ctx.y,
    borderColor: WARNA.garis,
    borderWidth: 0.8,
  });
  teks(ctx, 'PENGEMUDI', xTtd + 12, ctx.y - 16, { size: 7, font: ctx.bold, color: WARNA.redup });
  teks(ctx, data.supir.user.nama, xTtd + 12, ctx.y - tinggi + 22, { size: 8.5, font: ctx.bold });
  ctx.page.drawLine({
    start: { x: xTtd + 12, y: ctx.y - tinggi + 32 },
    end: { x: xTtd + lebarTtd - 12, y: ctx.y - tinggi + 32 },
    thickness: 0.6,
    color: WARNA.garis,
  });
  teks(ctx, data.supir.kode, xTtd + 12, ctx.y - tinggi + 11, { size: 7, color: WARNA.redup });

  ctx.y -= tinggi;
}

function gambarFooter(doc: PDFDocument, font: PDFFont, nomor: string): void {
  const halaman = doc.getPages();
  halaman.forEach((page, i) => {
    page.drawLine({
      start: { x: MARGIN, y: 34 },
      end: { x: A4.lebar - MARGIN, y: 34 },
      thickness: 0.5,
      color: WARNA.garis,
    });
    page.drawText(
      aman(`Dokumen dibuat otomatis oleh SI-CEKAT · ${nomor} · dicetak ${formatWaktu(new Date())}`),
      { x: MARGIN, y: 24, size: 6.5, font, color: WARNA.redup },
    );
    const label = `Halaman ${i + 1} dari ${halaman.length}`;
    page.drawText(label, {
      x: A4.lebar - MARGIN - font.widthOfTextAtSize(label, 6.5),
      y: 24,
      size: 6.5,
      font,
      color: WARNA.redup,
    });
  });
}

// ---------------------------------------------------------------------------
// API publik
// ---------------------------------------------------------------------------

/** Bangun dokumen PDF laporan inspeksi. Pure — bisa dipakai di browser & Node. */
export async function buatPdfInspeksi(data: InspeksiDetailDto): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Laporan Inspeksi ${data.nomor}`);
  doc.setAuthor('SI-CEKAT');

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const oblique = await doc.embedFont(StandardFonts.HelveticaOblique);

  const ctx: Ctx = { doc, page: doc.addPage([A4.lebar, A4.tinggi]), y: A4.tinggi, font, bold, oblique };

  gambarHeader(ctx, data);
  gambarBannerStatus(ctx, data);
  gambarInfo(ctx, data);
  gambarTabelParameter(ctx, data);

  // Tanda tangan (PNG data URL) — gagal parse tidak menggagalkan dokumen
  let ttdPng: Uint8Array | null = null;
  if (data.tandaTangan?.startsWith('data:image/png')) {
    try {
      const base64 = data.tandaTangan.split(',')[1];
      ttdPng = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    } catch {
      ttdPng = null;
    }
  }

  const yTtdAtas = ctx.y;
  gambarCatatanDanTtd(ctx, data);

  if (ttdPng) {
    try {
      const png = await doc.embedPng(ttdPng);
      // Skala proporsional ke kotak 110x40 di area tanda tangan
      const maks = { w: 110, h: 40 };
      const skala = Math.min(maks.w / png.width, maks.h / png.height);
      const w = png.width * skala;
      const h = png.height * skala;
      const xTtd = MARGIN + (LEBAR_ISI - 190) + 10;
      ctx.page.drawImage(png, { x: xTtd + 14, y: yTtdAtas - 32 - h, width: w, height: h });
    } catch {
      // lanjut tanpa gambar tanda tangan
    }
  }

  gambarFooter(doc, font, data.nomor);
  return doc.save();
}

/** Unduh PDF di browser. */
export async function unduhPdfInspeksi(data: InspeksiDetailDto): Promise<void> {
  const bytes = await buatPdfInspeksi(data);
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SI-CEKAT_${data.nomor}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
