/**
 * Generator PDF ramp check: menimpa (overlay) data inspeksi ke template
 * formulir resmi di public/templates/formulir_inspeksi_keselamatan.pdf.
 * Berjalan di browser memakai pdf-lib; koordinat di field-config.ts.
 */
import { PDFDocument, rgb, type PDFPage } from 'pdf-lib';
import { PDF_HEADER, PDF_ITEMS, PDF_KESIMPULAN, PDF_TTD } from './field-config';
import type { InspeksiDetailDto } from '@/lib/types';
import { formatTanggalLengkap } from '@/lib/format';

const HITAM = rgb(0, 0, 0);

function drawCheck(page: PDFPage, x: number, y: number, size = 8.5): void {
  // Offset kecil agar centang duduk di tengah kotak fisik template
  const ox = x + 1.5;
  const oy = y + 1.0;
  page.drawLine({
    start: { x: ox + size * 0.1, y: oy + size * 0.35 },
    end: { x: ox + size * 0.35, y: oy + size * 0.1 },
    thickness: 1.5,
    color: HITAM,
  });
  page.drawLine({
    start: { x: ox + size * 0.35, y: oy + size * 0.1 },
    end: { x: ox + size * 0.85, y: oy + size * 0.85 },
    thickness: 1.5,
    color: HITAM,
  });
}

function drawText(page: PDFPage, text: string | null | undefined, x: number, y: number, size = 9): void {
  if (!text || !String(text).trim()) return;
  try {
    page.drawText(String(text), { x, y, size, color: HITAM });
  } catch {
    // Karakter di luar encoding font standar dilewati saja
  }
}

function drawWrapped(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  size: number,
  maxWidth: number,
): void {
  const kata = text.split(' ');
  const baris: string[] = [];
  let sekarang = '';
  for (const k of kata) {
    const coba = sekarang ? `${sekarang} ${k}` : k;
    // pendekatan lebar karakter kasar (font standar Helvetica)
    if (coba.length * size * 0.55 > maxWidth && sekarang) {
      baris.push(sekarang);
      sekarang = k;
    } else {
      sekarang = coba;
    }
  }
  if (sekarang) baris.push(sekarang);
  baris.forEach((b, i) => drawText(page, b, x, y - i * (size + 2), size));
}

function hitungUmur(tanggalLahir: string | null | undefined): string {
  if (!tanggalLahir) return '';
  const lahir = new Date(tanggalLahir);
  const sekarang = new Date();
  let umur = sekarang.getFullYear() - lahir.getFullYear();
  const belumUlangTahun =
    sekarang.getMonth() < lahir.getMonth() ||
    (sekarang.getMonth() === lahir.getMonth() && sekarang.getDate() < lahir.getDate());
  if (belumUlangTahun) umur--;
  return umur > 0 ? `${umur} tahun` : '';
}

/** Buat PDF formulir terisi lalu unduh di browser. */
export async function unduhPdfInspeksi(
  data: InspeksiDetailDto & { supirTanggalLahir?: string | null },
): Promise<void> {
  const res = await fetch('/templates/formulir_inspeksi_keselamatan.pdf');
  if (!res.ok) {
    throw new Error('Template PDF tidak ditemukan di server (public/templates).');
  }
  const templateBytes = await res.arrayBuffer();
  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPages()[0];
  if (!page) throw new Error('Template PDF tidak memiliki halaman.');

  // --- Header: data pemeriksaan ---
  const h = PDF_HEADER;
  drawText(page, formatTanggalLengkap(data.tanggal), h.hariTanggal.x, h.hariTanggal.y, h.hariTanggal.size);
  drawText(page, data.lokasiNama, h.namaLokasi.x, h.namaLokasi.y, h.namaLokasi.size);
  drawText(page, data.supir.user.nama, h.namaPengemudi.x, h.namaPengemudi.y, h.namaPengemudi.size);
  drawText(page, hitungUmur(data.supirTanggalLahir), h.umur.x, h.umur.y, h.umur.size);

  drawText(page, data.kendaraan.namaPO, h.namaPO.x, h.namaPO.y, h.namaPO.size);
  drawText(page, data.kendaraan.nomorPolisi, h.nomorKendaraan.x, h.nomorKendaraan.y, h.nomorKendaraan.size);

  const dokumen = data.kendaraan.dokumen ?? [];
  const stuk = dokumen.find((d) => d.jenis === 'STUK');
  drawText(page, stuk?.nomor, h.nomorSTUK.x, h.nomorSTUK.y, h.nomorSTUK.size);
  // Sifat kendaraan: reguler bila punya KP Reguler, selain itu cadangan
  if (dokumen.some((d) => d.jenis === 'KP_REGULER' && d.nomor)) {
    drawCheck(page, h.sifat.reguler.x, h.sifat.reguler.y, 10);
  } else if (dokumen.some((d) => d.jenis === 'KP_CADANGAN' && d.nomor)) {
    drawCheck(page, h.sifat.cadangan.x, h.sifat.cadangan.y, 10);
  }

  // Checkbox lokasi
  const lokasi = h.lokasi[data.lokasiTipe === 'TERMINAL' ? 'terminal' : data.lokasiTipe === 'POOL' ? 'pool' : 'lainnya'];
  drawCheck(page, lokasi.x, lokasi.y, lokasi.size);

  // Checkbox jenis trayek
  const jenis =
    data.snapshotJenisAngkutan === 'AKAP'
      ? h.jenisTrayek.akap
      : data.snapshotJenisAngkutan === 'AKDP'
        ? h.jenisTrayek.akdp
        : h.jenisTrayek.pariwisata;
  drawCheck(page, jenis.x, jenis.y, jenis.size);
  drawText(page, data.snapshotTrayek, h.trayek.x, h.trayek.y, h.trayek.size);

  // --- 31 parameter uji ---
  for (const item of data.items) {
    const koordinat = PDF_ITEMS[item.itemKode];
    if (!koordinat) continue;

    if (item.ok) {
      drawCheck(page, koordinat.x_ok, koordinat.y);
      continue;
    }

    // Seksi I punya sub-kolom gagal: "Tidak berlaku" vs "Tidak ada"
    if (item.kondisi === 'tidak_ada' && koordinat.x_gagal2) {
      drawCheck(page, koordinat.x_gagal2, koordinat.y);
    } else {
      drawCheck(page, koordinat.x_gagal, koordinat.y);
    }

    // Item kanan/kiri: tandai sisi yang bermasalah
    if (koordinat.x_gagal_kanan && koordinat.x_gagal_kiri) {
      if (item.detailKanan === false) drawCheck(page, koordinat.x_gagal_kanan, koordinat.y);
      if (item.detailKiri === false) drawCheck(page, koordinat.x_gagal_kiri, koordinat.y);
    }
  }

  // --- Kesimpulan & sanksi ---
  const k = PDF_KESIMPULAN;
  if (data.statusFinal === 'LAYAK') {
    drawCheck(page, k.layakJalan.x, k.layakJalan.y, k.layakJalan.size);
  } else if (data.statusFinal === 'TIDAK_LAYAK') {
    drawCheck(page, k.tidakLayakJalan.x, k.tidakLayakJalan.y, k.tidakLayakJalan.size);
  }

  if (data.sanksi === 'DIIJINKAN_OPERASIONAL') drawCheck(page, k.diijinkanOperasi.x, k.diijinkanOperasi.y, k.diijinkanOperasi.size);
  else if (data.sanksi === 'PERINGATAN_PERBAIKI') drawCheck(page, k.peringatanPerbaiki.x, k.peringatanPerbaiki.y, k.peringatanPerbaiki.size);
  else if (data.sanksi === 'TILANG_DILARANG_OPERASIONAL') drawCheck(page, k.tilangDilarang.x, k.tilangDilarang.y, k.tilangDilarang.size);
  else if (data.sanksi === 'DILARANG_OPERASIONAL') drawCheck(page, k.dilarangOperasi.x, k.dilarangOperasi.y, k.dilarangOperasi.size);

  if (data.catatan) {
    drawWrapped(page, data.catatan, k.catatan.x, k.catatan.y, k.catatan.size, k.catatan.maxWidth);
  }

  // --- Tanda tangan pengemudi ---
  if (data.tandaTangan?.startsWith('data:image/png')) {
    try {
      const base64 = data.tandaTangan.split(',')[1];
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const png = await pdfDoc.embedPng(bytes);
      const t = PDF_TTD.pengemudi;
      page.drawImage(png, { x: t.x, y: t.y, width: t.width, height: t.height });
    } catch {
      // Lanjut tanpa gambar tanda tangan bila gagal ditempel
    }
  }
  drawText(page, data.supir.user.nama, PDF_TTD.namaPengemudi.x, PDF_TTD.namaPengemudi.y, PDF_TTD.namaPengemudi.size);

  // --- Unduh ---
  const pdfBytes = await pdfDoc.save();
  const buffer = new Uint8Array(pdfBytes);
  const blob = new Blob([buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SI-CEKAT_${data.nomor}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
