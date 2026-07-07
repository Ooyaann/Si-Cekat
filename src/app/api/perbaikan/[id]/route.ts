import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { perbaikanUpdateSchema } from '@/lib/validators/perbaikan';
import { getSettings } from '@/lib/settings';
import { catatAudit } from '@/lib/audit';

type Params = { id: string };

type TxClient = Parameters<Parameters<typeof db.$transaction>[0]>[0];

/**
 * Bebaskan kendaraan DITAHAN bila seluruh perbaikannya sudah tidak MENUNGGU.
 * Saat mode verifikasi ketat aktif, status dibiarkan DITAHAN — kendaraan baru
 * AKTIF setelah lulus inspeksi ulang (lihat POST /api/inspeksi).
 *
 * `verifikasiKetat` diambil pemanggil SEBELUM transaksi dibuka — memanggil
 * getSettings() (koneksi terpisah) di dalam transaksi bisa deadlock.
 */
async function cobaBebaskanKendaraan(
  tx: TxClient,
  kendaraanId: string,
  verifikasiKetat: boolean,
): Promise<void> {
  if (verifikasiKetat) return;
  const menunggu = await tx.perbaikan.count({ where: { kendaraanId, status: 'MENUNGGU' } });
  if (menunggu > 0) return;

  const kendaraan = await tx.kendaraan.findUnique({
    where: { id: kendaraanId },
    select: { status: true },
  });
  if (kendaraan?.status === 'DITAHAN') {
    await tx.kendaraan.update({ where: { id: kendaraanId }, data: { status: 'AKTIF' } });
  }
}

/** PATCH /api/perbaikan/[id] — perbarui/selesaikan perbaikan (admin). */
export const PATCH = handleApi<Params>(async (req, ctx) => {
  const session = await requireAuth(AREA_ADMIN);
  const { id } = await ctx.params;
  const input = perbaikanUpdateSchema.parse(await readJson(req));

  const ada = await db.perbaikan.findUnique({ where: { id }, select: { id: true, status: true } });
  if (!ada) throw new ApiError(404, 'Log perbaikan tidak ditemukan');

  // Menandai SELESAI tanpa tanggal -> pakai hari ini
  const tanggalSelesai =
    input.status === 'SELESAI'
      ? (input.tanggalSelesai ?? new Date(new Date().toISOString().slice(0, 10)))
      : input.status === 'MENUNGGU'
        ? null
        : input.tanggalSelesai;

  const { verifikasiKetat } = await getSettings();

  const perbaikan = await db.$transaction(async (tx) => {
    const updated = await tx.perbaikan.update({
      where: { id },
      data: {
        ...(input.deskripsi !== undefined ? { deskripsi: input.deskripsi } : {}),
        ...(input.catatan !== undefined ? { catatan: input.catatan } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(tanggalSelesai !== undefined ? { tanggalSelesai } : {}),
      },
      include: {
        kendaraan: { select: { id: true, kode: true, nomorPolisi: true, namaPO: true, status: true } },
        inspeksi: { select: { id: true, nomor: true, statusFinal: true } },
        dicatatOleh: { select: { nama: true } },
      },
    });

    await cobaBebaskanKendaraan(tx, updated.kendaraanId, verifikasiKetat);

    return updated;
  });

  await catatAudit({
    userId: session.id,
    aksi: 'UPDATE',
    entitas: 'perbaikan',
    entitasId: id,
    detail: { field: Object.keys(input) },
  });

  return jsonOk(perbaikan);
});

/**
 * DELETE /api/perbaikan/[id] — hapus log perbaikan (admin).
 * Ikut mengecek pembebasan kendaraan: bila log MENUNGGU terakhir dihapus,
 * kendaraan DITAHAN tidak boleh menggantung selamanya.
 */
export const DELETE = handleApi<Params>(async (_req, ctx) => {
  const session = await requireAuth(AREA_ADMIN);
  const { id } = await ctx.params;

  const { verifikasiKetat } = await getSettings();

  await db.$transaction(async (tx) => {
    const dihapus = await tx.perbaikan.delete({ where: { id }, select: { kendaraanId: true } });
    await cobaBebaskanKendaraan(tx, dihapus.kendaraanId, verifikasiKetat);
  });

  await catatAudit({ userId: session.id, aksi: 'DELETE', entitas: 'perbaikan', entitasId: id });

  return jsonOk({ terhapus: true });
});
