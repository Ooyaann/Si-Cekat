// Uji render rekap PDF berkala (jalankan: npx tsx scratch/test-pdf-rekap.ts [output])
import { writeFileSync } from 'node:fs';
import { buatPdfRekap } from '../src/lib/pdf/rekap';
import type { RekapRowDto, StatusInspeksi } from '../src/lib/types';

const ARMADA = [
  { nomorPolisi: 'B 7123 KCA', namaPO: 'PO. Sinar Jaya', merk: 'Mercedes-Benz', model: 'OH 1626L', tahun: 2019 },
  { nomorPolisi: 'D 5678 EF', namaPO: 'PO. Kramat Djati', merk: 'Hino', model: 'RK8 R260', tahun: 2021 },
  { nomorPolisi: 'B 3345 TQ', namaPO: 'PO. Sinar Jaya', merk: 'Mercedes-Benz', model: 'OH 1526', tahun: 2017 },
];
const SUPIR = ['Budi Santoso', 'Agus Setiawan', 'Joko Prasetyo'];
const STATUS: StatusInspeksi[] = ['LAYAK', 'LAYAK', 'PERINGATAN', 'LAYAK', 'TIDAK_LAYAK'];

const rows: RekapRowDto[] = Array.from({ length: 23 }, (_, i) => {
  const armada = ARMADA[i % ARMADA.length];
  const statusFinal = STATUS[i % STATUS.length];
  return {
    id: `r${i}`,
    nomor: `RC-202607${String((i % 28) + 1).padStart(2, '0')}-00${(i % 3) + 1}`,
    tanggal: `2026-07-${String((i % 28) + 1).padStart(2, '0')}`,
    waktuSubmit: `2026-07-${String((i % 28) + 1).padStart(2, '0')}T06:30:00+07:00`,
    durasiDetik: 900 + i * 13,
    lokasiTipe: 'POOL',
    lokasiNama: 'Pool Jakarta Utama',
    snapshotTrayek: 'Jakarta - Bandung',
    snapshotJenisAngkutan: 'AKAP',
    statusFinal,
    sanksi: statusFinal === 'LAYAK' ? 'DIIJINKAN_OPERASIONAL' : 'DILARANG_OPERASIONAL',
    skorPersen: statusFinal === 'LAYAK' ? 100 : statusFinal === 'PERINGATAN' ? 95 : 88,
    catatan: null,
    supir: { kode: `DRV-000${(i % 3) + 1}`, nomorSIM: '8291-3321-998', user: { nama: SUPIR[i % 3] } },
    kendaraan: { kode: `KND-000${(i % 3) + 1}`, ...armada },
    itemStatus: {},
  };
});

async function main() {
  const bytes = await buatPdfRekap(rows, '1 Jul 2026 - 31 Jul 2026');
  const out = process.argv[2] ?? 'scratch/test-rekap.pdf';
  writeFileSync(out, bytes);
  console.log('Rekap PDF ditulis ke', out, `(${(bytes.length / 1024).toFixed(1)} KB)`);
}
main();
