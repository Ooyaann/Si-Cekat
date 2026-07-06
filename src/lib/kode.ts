import { db } from '@/lib/db';

/**
 * Pembuat kode berurutan yang mudah dibaca manusia (DRV-0001, KND-0001).
 * Mengambil angka terbesar yang sudah ada lalu +1; tabrakan karena race
 * ditangani pemanggil dengan retry (constraint unique tetap penjaga akhir).
 */

function angkaBerikutnya(kodeTerakhir: string | undefined, prefix: string): number {
  if (!kodeTerakhir) return 1;
  const angka = parseInt(kodeTerakhir.slice(prefix.length + 1), 10);
  return Number.isNaN(angka) ? 1 : angka + 1;
}

export async function kodeSupirBerikutnya(): Promise<string> {
  const terakhir = await db.supir.findFirst({ orderBy: { kode: 'desc' }, select: { kode: true } });
  return `DRV-${String(angkaBerikutnya(terakhir?.kode, 'DRV')).padStart(4, '0')}`;
}

export async function kodeKendaraanBerikutnya(): Promise<string> {
  const terakhir = await db.kendaraan.findFirst({ orderBy: { kode: 'desc' }, select: { kode: true } });
  return `KND-${String(angkaBerikutnya(terakhir?.kode, 'KND')).padStart(4, '0')}`;
}

/** Nomor ramp check: RC-YYYYMMDD-001 (urutan per tanggal). */
export async function nomorInspeksiBerikutnya(tanggal: Date): Promise<string> {
  const tanggalStr = tanggal.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `RC-${tanggalStr}-`;
  const terakhir = await db.inspeksi.findFirst({
    where: { nomor: { startsWith: prefix } },
    orderBy: { nomor: 'desc' },
    select: { nomor: true },
  });
  const urut = terakhir ? parseInt(terakhir.nomor.slice(prefix.length), 10) + 1 : 1;
  return `${prefix}${String(urut).padStart(3, '0')}`;
}

/** Jalankan operasi yang bisa bentrok kode unik, dengan beberapa kali percobaan. */
export async function denganRetryKodeUnik<T>(fn: () => Promise<T>, maksimal = 3): Promise<T> {
  let terakhir: unknown;
  for (let i = 0; i < maksimal; i++) {
    try {
      return await fn();
    } catch (err) {
      terakhir = err;
      if ((err as { code?: string })?.code !== 'P2002') throw err;
    }
  }
  throw terakhir;
}
