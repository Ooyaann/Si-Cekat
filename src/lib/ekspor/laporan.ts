/**
 * Ekspor laporan rekapitulasi ke Excel (.xlsx, via exceljs) dan CSV.
 * Kolom identitas + hasil + status 31 parameter uji individual.
 */
import type { RekapRowDto } from '@/lib/types';
import { SEMUA_ITEM } from '@/lib/inspeksi/form-items';
import {
  LABEL_JENIS_ANGKUTAN,
  LABEL_LOKASI_TIPE,
  LABEL_SANKSI,
  LABEL_STATUS_INSPEKSI,
  formatDurasi,
  formatTanggal,
  formatWaktu,
} from '@/lib/format';

const KOLOM_UTAMA = [
  'No',
  'Nomor RC',
  'Tanggal',
  'Waktu Kirim',
  'PO',
  'Supir',
  'No. SIM',
  'Nomor Polisi',
  'Merk',
  'Model',
  'Tahun',
  'Jenis',
  'Trayek',
  'Lokasi',
  'Durasi',
  'Skor (%)',
  'Status',
  'Sanksi',
  'Catatan',
];

function barisData(row: RekapRowDto, index: number): (string | number)[] {
  return [
    index + 1,
    row.nomor,
    formatTanggal(row.tanggal),
    formatWaktu(row.waktuSubmit),
    row.kendaraan.namaPO,
    row.supir.user.nama,
    row.supir.nomorSIM,
    row.kendaraan.nomorPolisi,
    row.kendaraan.merk,
    row.kendaraan.model,
    row.kendaraan.tahun,
    LABEL_JENIS_ANGKUTAN[row.snapshotJenisAngkutan] ?? row.snapshotJenisAngkutan,
    row.snapshotTrayek ?? '-',
    `${LABEL_LOKASI_TIPE[row.lokasiTipe]} - ${row.lokasiNama}`,
    formatDurasi(row.durasiDetik),
    row.skorPersen,
    LABEL_STATUS_INSPEKSI[row.statusFinal] ?? row.statusFinal,
    LABEL_SANKSI[row.sanksi] ?? row.sanksi,
    row.catatan ?? '',
    ...SEMUA_ITEM.map((item) => {
      const ok = row.itemStatus[item.kode];
      return ok === undefined ? '-' : ok ? 'OK' : 'X';
    }),
  ];
}

function namaFile(ekstensi: string): string {
  const stamp = new Date().toISOString().slice(0, 10);
  return `laporan-ramp-check-${stamp}.${ekstensi}`;
}

function unduhBlob(blob: Blob, nama: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  a.click();
  URL.revokeObjectURL(url);
}

export async function eksporExcel(rows: RekapRowDto[]): Promise<void> {
  const { Workbook } = await import('exceljs');
  const wb = new Workbook();
  wb.creator = 'SI-CEKAT';
  const ws = wb.addWorksheet('Rekap Ramp Check', {
    views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }],
  });

  const header = [...KOLOM_UTAMA, ...SEMUA_ITEM.map((item) => item.label)];
  ws.addRow(header);

  const barisHeader = ws.getRow(1);
  barisHeader.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
  barisHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF203C56' } };
  barisHeader.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  barisHeader.height = 28;

  rows.forEach((row, i) => {
    const r = ws.addRow(barisData(row, i));
    r.font = { size: 10 };
    // Warna sel status
    const selStatus = r.getCell(17);
    selStatus.font = {
      size: 10,
      bold: true,
      color: {
        argb:
          row.statusFinal === 'LAYAK'
            ? 'FF15803D'
            : row.statusFinal === 'PERINGATAN'
              ? 'FFB45309'
              : 'FFB91C1C',
      },
    };
    // Sel item gagal diberi latar merah muda agar mudah dipindai
    SEMUA_ITEM.forEach((item, idx) => {
      if (row.itemStatus[item.kode] === false) {
        const sel = r.getCell(KOLOM_UTAMA.length + idx + 1);
        sel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
        sel.font = { size: 10, bold: true, color: { argb: 'FFB91C1C' } };
      }
    });
  });

  // Lebar kolom
  ws.columns.forEach((col, idx) => {
    if (idx === 0) col.width = 5;
    else if (idx < KOLOM_UTAMA.length) col.width = Math.max(12, (header[idx]?.length ?? 10) + 4);
    else col.width = 9;
  });

  const buffer = await wb.xlsx.writeBuffer();
  unduhBlob(
    new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    namaFile('xlsx'),
  );
}

export function eksporCsv(rows: RekapRowDto[]): void {
  const header = [...KOLOM_UTAMA, ...SEMUA_ITEM.map((item) => item.label)];
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    header.map(escape).join(','),
    ...rows.map((row, i) => barisData(row, i).map(escape).join(',')),
  ];
  // BOM agar Excel membaca UTF-8 dengan benar
  unduhBlob(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }), namaFile('csv'));
}
