// Uji render PDF laporan inspeksi dengan data contoh (jalankan: npx tsx scratch/test-pdf.ts)
import { writeFileSync } from 'node:fs';
import { buatPdfInspeksi } from '../src/lib/pdf/generator';
import type { InspeksiDetailDto } from '../src/lib/types';
import { SEMUA_ITEM } from '../src/lib/inspeksi/form-items';

// Tanda tangan contoh: coretan sederhana di kanvas 240x90 (PNG dari data URL kecil)
const TTD =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const GAGAL: Record<string, { kondisi: string; detailKanan?: boolean; detailKiri?: boolean }> = {
  'TU-A-003': { kondisi: 'fail', detailKanan: false, detailKiri: true },
  'TP-C-013': { kondisi: 'fail' },
  'ADM-003': { kondisi: 'tidak_ada' },
};

const data: InspeksiDetailDto = {
  id: 'test',
  nomor: 'RC-20260706-001',
  tanggal: '2026-07-06',
  waktuMulai: '2026-07-06T06:15:00+07:00',
  waktuSubmit: '2026-07-06T06:38:20+07:00',
  durasiDetik: 1400,
  lokasiTipe: 'POOL',
  lokasiNama: 'Pool Jakarta Utama',
  statusFinal: 'TIDAK_LAYAK',
  sanksi: 'DILARANG_OPERASIONAL',
  skorPersen: 90,
  catatan:
    'Lampu rem sisi kanan mati total saat diuji. Wiper macet di posisi tengah. KP cadangan tidak ditemukan di dalam kendaraan. Kendaraan ditahan di pool sampai perbaikan selesai dan diverifikasi ulang oleh petugas.',
  tandaTangan: TTD,
  snapshotTrayek: 'Jakarta - Yogyakarta',
  snapshotJenisAngkutan: 'AKAP',
  supirId: 'sup-1',
  supir: {
    id: 'sup-1',
    kode: 'DRV-0001',
    nomorSIM: '8291-3321-998',
    tipeSIM: 'B1 Umum',
    user: { nama: 'Budi Santoso' },
  },
  kendaraan: {
    id: 'knd-4',
    kode: 'KND-0004',
    nomorPolisi: 'B 3345 TQ',
    namaPO: 'PO. Sinar Jaya',
    merk: 'Mercedes-Benz',
    model: 'OH 1526',
    tahun: 2017,
    kapasitas: 40,
    dokumen: [
      { id: 'd1', jenis: 'STUK', nomor: 'KIR-JKT-1745-D', berlakuSampai: '2026-08-16' },
      { id: 'd2', jenis: 'KP_REGULER', nomor: 'KP-2023-0404', berlakuSampai: '2026-06-13' },
    ],
  },
  items: SEMUA_ITEM.map((m, i) => {
    const gagal = GAGAL[m.kode];
    const kondisiOk = m.tipe === 'radio_status' || m.tipe === 'radio_sim' ? 'ada_berlaku' : 'ok';
    return {
      id: `item-${i}`,
      itemKode: m.kode,
      seksi: m.seksi,
      ok: !gagal,
      kondisi: gagal?.kondisi ?? kondisiOk,
      detailKanan: gagal?.detailKanan ?? null,
      detailKiri: gagal?.detailKiri ?? null,
      keterangan: m.tipe === 'radio_sim' ? 'B1 Umum' : null,
    };
  }),
  perbaikan: [],
};

async function main() {
  const bytes = await buatPdfInspeksi(data);
  const out = process.argv[2] ?? 'scratch/test-laporan.pdf';
  writeFileSync(out, bytes);
  console.log('PDF ditulis ke', out, `(${(bytes.length / 1024).toFixed(1)} KB)`);
}
main();
