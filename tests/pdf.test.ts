import { describe, expect, it } from 'vitest';
import { buatPdfInspeksi } from '@/lib/pdf/generator';
import { buatPdfRekap } from '@/lib/pdf/rekap';
import { SEMUA_ITEM } from '@/lib/inspeksi/form-items';
import type { InspeksiDetailDto, RekapRowDto } from '@/lib/types';

const TTD =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const detail: InspeksiDetailDto = {
  id: 't1',
  nomor: 'RC-20260707-001',
  tanggal: '2026-07-07',
  waktuMulai: '2026-07-07T06:00:00+07:00',
  waktuSubmit: '2026-07-07T06:20:00+07:00',
  durasiDetik: 1200,
  lokasiTipe: 'POOL',
  lokasiNama: 'Pool Jakarta Utama',
  statusFinal: 'TIDAK_LAYAK',
  sanksi: 'DILARANG_OPERASIONAL',
  skorPersen: 94,
  catatan: 'Uji otomatis.',
  tandaTangan: TTD,
  snapshotTrayek: 'Jakarta - Bandung',
  snapshotJenisAngkutan: 'AKAP',
  supirId: 's1',
  supir: { id: 's1', kode: 'DRV-0001', nomorSIM: '1234-5678', tipeSIM: 'B1 Umum', user: { nama: 'Budi' } },
  kendaraan: {
    id: 'k1',
    kode: 'KND-0001',
    nomorPolisi: 'B 1234 CD',
    namaPO: 'PO. Contoh',
    merk: 'Hino',
    model: 'RK8',
    tahun: 2020,
    kapasitas: 40,
    dokumen: [],
  },
  items: SEMUA_ITEM.map((m, i) => ({
    id: `i${i}`,
    itemKode: m.kode,
    seksi: m.seksi,
    ok: m.kode !== 'TU-A-003',
    kondisi: m.kode === 'TU-A-003' ? 'fail' : 'ok',
    detailKanan: m.kode === 'TU-A-003' ? false : null,
    detailKiri: m.kode === 'TU-A-003' ? true : null,
    keterangan: null,
  })),
  perbaikan: [],
};

const rekapRows: RekapRowDto[] = [
  {
    id: 'r1',
    nomor: 'RC-20260707-001',
    tanggal: '2026-07-07',
    waktuSubmit: '2026-07-07T06:20:00+07:00',
    durasiDetik: 1200,
    lokasiTipe: 'POOL',
    lokasiNama: 'Pool',
    snapshotTrayek: null,
    snapshotJenisAngkutan: 'AKAP',
    statusFinal: 'LAYAK',
    sanksi: 'DIIJINKAN_OPERASIONAL',
    skorPersen: 100,
    catatan: null,
    supir: { kode: 'DRV-0001', nomorSIM: '1234', user: { nama: 'Budi' } },
    kendaraan: { kode: 'KND-0001', nomorPolisi: 'B 1234 CD', namaPO: 'PO. Contoh', merk: 'Hino', model: 'RK8', tahun: 2020 },
    itemStatus: {},
  },
];

function headerPdf(bytes: Uint8Array): string {
  return String.fromCharCode(...bytes.slice(0, 5));
}

describe('generator PDF', () => {
  it('laporan inspeksi menghasilkan dokumen PDF yang sah', async () => {
    const bytes = await buatPdfInspeksi(detail);
    expect(headerPdf(bytes)).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(4000);
  });

  it('rekap berkala menghasilkan dokumen PDF yang sah', async () => {
    const bytes = await buatPdfRekap(rekapRows, '1 Jul - 31 Jul 2026');
    expect(headerPdf(bytes)).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(3000);
  });
});
