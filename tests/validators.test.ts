import { describe, expect, it } from 'vitest';
import { inspeksiCreateSchema } from '@/lib/validators/inspeksi';
import { kendaraanCreateSchema } from '@/lib/validators/kendaraan';
import { SEMUA_ITEM, type ItemUjiFlat } from '@/lib/inspeksi/form-items';

const TTD = 'data:image/png;base64,iVBORw0KGgo=';

function kondisiOk(item: ItemUjiFlat): string {
  return item.tipe === 'radio_status' || item.tipe === 'radio_sim' ? 'ada_berlaku' : 'ok';
}

function payloadDasar(overrideItems: Record<string, object> = {}) {
  return {
    kendaraanId: 'knd-1',
    lokasiTipe: 'POOL',
    lokasiNama: 'Pool Jakarta Utama',
    tandaTangan: TTD,
    waktuMulai: new Date().toISOString(),
    items: SEMUA_ITEM.map((item) => ({
      kode: item.kode,
      kondisi: kondisiOk(item),
      ...overrideItems[item.kode],
    })),
  };
}

describe('inspeksiCreateSchema', () => {
  it('payload lengkap 31 item yang valid diterima', () => {
    expect(inspeksiCreateSchema.safeParse(payloadDasar()).success).toBe(true);
  });

  it('jumlah item kurang dari 31 ditolak', () => {
    const payload = payloadDasar();
    payload.items = payload.items.slice(0, 30);
    expect(inspeksiCreateSchema.safeParse(payload).success).toBe(false);
  });

  it('nilai kondisi yang tidak sah untuk tipe item ditolak', () => {
    // toggle_basic tidak mengenal 'ada_berlaku'
    const payload = payloadDasar({ 'TU-B-005': { kondisi: 'ada_berlaku' } });
    expect(inspeksiCreateSchema.safeParse(payload).success).toBe(false);
  });

  it('item kanan/kiri gagal tanpa detail sisi ditolak', () => {
    const payload = payloadDasar({ 'TU-A-003': { kondisi: 'fail' } });
    expect(inspeksiCreateSchema.safeParse(payload).success).toBe(false);
  });

  it('item kanan/kiri gagal tetapi kedua sisi baik ditolak', () => {
    const payload = payloadDasar({
      'TU-A-003': { kondisi: 'fail', detailKanan: true, detailKiri: true },
    });
    expect(inspeksiCreateSchema.safeParse(payload).success).toBe(false);
  });

  it('tanda tangan bukan gambar ditolak', () => {
    const payload = { ...payloadDasar(), tandaTangan: 'bukan-gambar' };
    expect(inspeksiCreateSchema.safeParse(payload).success).toBe(false);
  });
});

describe('kendaraanCreateSchema', () => {
  const dasar = {
    nomorPolisi: 'B 1234 CD',
    namaPO: 'PO. Contoh',
    merk: 'Hino',
    model: 'RK8',
    tahun: 2020,
    kapasitas: 40,
    jenisAngkutan: 'AKAP',
  };

  it('data armada valid diterima', () => {
    expect(kendaraanCreateSchema.safeParse(dasar).success).toBe(true);
  });

  it('format plat nomor salah ditolak', () => {
    expect(kendaraanCreateSchema.safeParse({ ...dasar, nomorPolisi: '1234CD' }).success).toBe(false);
  });

  it('tahun di luar jangkauan ditolak', () => {
    expect(kendaraanCreateSchema.safeParse({ ...dasar, tahun: 1980 }).success).toBe(false);
  });
});
