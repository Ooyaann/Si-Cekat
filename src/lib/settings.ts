import { db } from '@/lib/db';
import { DEFAULT_ITEM_KRITIS } from '@/lib/inspeksi/form-items';

/**
 * Pengaturan sistem yang dapat diubah admin. Disimpan di tabel `pengaturan`
 * sebagai pasangan key/value JSON; nilai di bawah ini adalah bawaan ketika
 * key belum pernah disimpan.
 */
export interface SystemSettings {
  /** Skor minimal (%) agar inspeksi tanpa kegagalan kritis tetap LAYAK. */
  batasSkorLayak: number;
  /** Berapa hari sebelum kedaluwarsa dokumen mulai diperingatkan. */
  ambangDokumenHari: number;
  /** Durasi pengisian (detik) di bawah ini dicurigai asal-asalan. */
  ambangDurasiDetik: number;
  /** Master switch notifikasi. */
  notifAktif: boolean;
  /**
   * Mode verifikasi ketat: kendaraan DITAHAN tidak otomatis AKTIF saat
   * perbaikan selesai — wajib lulus inspeksi ulang terlebih dahulu.
   */
  verifikasiKetat: boolean;
  /** Kode item yang dianggap kritis (gagal = TIDAK LAYAK). */
  itemKritis: string[];
}

export const DEFAULT_SETTINGS: SystemSettings = {
  batasSkorLayak: 90,
  ambangDokumenHari: 30,
  ambangDurasiDetik: 120,
  notifAktif: true,
  verifikasiKetat: false,
  itemKritis: DEFAULT_ITEM_KRITIS,
};

const SETTING_KEYS: Record<keyof SystemSettings, string> = {
  batasSkorLayak: 'batas_skor_layak',
  ambangDokumenHari: 'ambang_dokumen_hari',
  ambangDurasiDetik: 'ambang_durasi_detik',
  notifAktif: 'notif_aktif',
  verifikasiKetat: 'verifikasi_ketat',
  itemKritis: 'item_kritis',
};

export async function getSettings(): Promise<SystemSettings> {
  const rows = await db.pengaturan.findMany();
  const byKey = new Map(rows.map((row) => [row.key, row.value]));

  const settings: SystemSettings = { ...DEFAULT_SETTINGS };
  for (const [prop, key] of Object.entries(SETTING_KEYS) as [keyof SystemSettings, string][]) {
    const value = byKey.get(key);
    if (value !== undefined && value !== null) {
      // Nilai sudah divalidasi zod saat disimpan; langsung dipakai.
      (settings as Record<keyof SystemSettings, unknown>)[prop] = value;
    }
  }
  return settings;
}

export async function saveSettings(partial: Partial<SystemSettings>): Promise<void> {
  const entries = Object.entries(partial) as [keyof SystemSettings, unknown][];
  await db.$transaction(
    entries.map(([prop, value]) =>
      db.pengaturan.upsert({
        where: { key: SETTING_KEYS[prop] },
        create: { key: SETTING_KEYS[prop], value: value as object },
        update: { value: value as object },
      }),
    ),
  );
}
