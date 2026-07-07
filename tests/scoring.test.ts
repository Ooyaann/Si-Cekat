import { describe, expect, it } from 'vitest';
import { nilaiInspeksi, type ItemPenilaian } from '@/lib/inspeksi/scoring';
import { DEFAULT_ITEM_KRITIS, SEMUA_ITEM, type ItemUjiFlat } from '@/lib/inspeksi/form-items';

const OPSI = { batasSkorLayak: 90, itemKritis: DEFAULT_ITEM_KRITIS };

function kondisiOk(item: ItemUjiFlat): string {
  return item.tipe === 'radio_status' || item.tipe === 'radio_sim' ? 'ada_berlaku' : 'ok';
}

/** Semua item baik, kecuali yang dioverride. */
function buatItems(override: Record<string, Partial<ItemPenilaian>> = {}): ItemPenilaian[] {
  return SEMUA_ITEM.map((item) => ({
    kode: item.kode,
    kondisi: kondisiOk(item),
    ...override[item.kode],
  }));
}

describe('nilaiInspeksi', () => {
  it('semua baik -> LAYAK, skor 100, diijinkan operasional', () => {
    const hasil = nilaiInspeksi(buatItems(), OPSI);
    expect(hasil.statusFinal).toBe('LAYAK');
    expect(hasil.skorPersen).toBe(100);
    expect(hasil.sanksi).toBe('DIIJINKAN_OPERASIONAL');
    expect(hasil.itemBermasalah).toHaveLength(0);
  });

  it('gagal administrasi (Seksi I kritis) -> TIDAK_LAYAK + tilang', () => {
    const hasil = nilaiInspeksi(buatItems({ 'ADM-001': { kondisi: 'tidak_berlaku' } }), OPSI);
    expect(hasil.statusFinal).toBe('TIDAK_LAYAK');
    expect(hasil.sanksi).toBe('TILANG_DILARANG_OPERASIONAL');
  });

  it('gagal teknis utama (Seksi II kritis) -> TIDAK_LAYAK + dilarang operasional', () => {
    const hasil = nilaiInspeksi(buatItems({ 'TU-B-005': { kondisi: 'fail' } }), OPSI);
    expect(hasil.statusFinal).toBe('TIDAK_LAYAK');
    expect(hasil.sanksi).toBe('DILARANG_OPERASIONAL');
  });

  it('gagal item penunjang non-kritis -> PERINGATAN + wajib perbaikan', () => {
    const hasil = nilaiInspeksi(buatItems({ 'TP-E-017': { kondisi: 'fail' } }), OPSI);
    expect(hasil.statusFinal).toBe('PERINGATAN');
    expect(hasil.sanksi).toBe('PERINGATAN_PERBAIKI');
    expect(hasil.skorPersen).toBeLessThan(100);
  });

  it('item kanan/kiri yang gagal dicatat per sisi bermasalah', () => {
    const hasil = nilaiInspeksi(
      buatItems({ 'TU-A-003': { kondisi: 'fail', detailKanan: false, detailKiri: true } }),
      OPSI,
    );
    expect(hasil.itemBermasalah).toHaveLength(1);
    expect(hasil.itemBermasalah[0].label).toContain('(Kanan)');
  });

  it('daftar item kritis dari pengaturan dihormati (Seksi II jadi non-kritis)', () => {
    const kritisHanyaSeksiI = SEMUA_ITEM.filter((i) => i.seksi === 'I').map((i) => i.kode);
    const hasil = nilaiInspeksi(buatItems({ 'TU-B-005': { kondisi: 'fail' } }), {
      batasSkorLayak: 50,
      itemKritis: kritisHanyaSeksiI,
    });
    expect(hasil.statusFinal).toBe('PERINGATAN');
  });

  it('skor di bawah ambang tanpa kegagalan kritis -> PERINGATAN', () => {
    // Gagalkan 4 item non-kritis Seksi III -> skor 27/31 = 87% (< 90)
    const hasil = nilaiInspeksi(
      buatItems({
        'TP-E-017': { kondisi: 'fail' },
        'TP-E-018': { kondisi: 'fail' },
        'TP-E-019': { kondisi: 'fail' },
        'TP-F-022': { kondisi: 'fail' },
      }),
      OPSI,
    );
    expect(hasil.skorPersen).toBeLessThan(90);
    expect(hasil.statusFinal).toBe('PERINGATAN');
  });
});
