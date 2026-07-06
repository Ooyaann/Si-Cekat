import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';
import { perbaikanUpdateSchema } from '@/lib/validators/perbaikan';
import { catatAudit } from '@/lib/audit';

type Params = { id: string };

/** PATCH /api/perbaikan/[id] — perbarui/selesaikan perbaikan (admin). */
export const PATCH = handleApi<Params>(async (req, ctx) => {
  const session = await requireAuth('ADMIN');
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

    const perbaikanAktifCount = await tx.perbaikan.count({
      where: {
        kendaraanId: updated.kendaraanId,
        status: 'MENUNGGU',
      },
    });

    if (perbaikanAktifCount === 0 && updated.kendaraan.status === 'DITAHAN') {
      await tx.kendaraan.update({
        where: { id: updated.kendaraanId },
        data: { status: 'AKTIF' },
      });
    }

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

/** DELETE /api/perbaikan/[id] — hapus log perbaikan (admin). */
export const DELETE = handleApi<Params>(async (_req, ctx) => {
  const session = await requireAuth('ADMIN');
  const { id } = await ctx.params;

  await db.perbaikan.delete({ where: { id } });

  await catatAudit({ userId: session.id, aksi: 'DELETE', entitas: 'perbaikan', entitasId: id });

  return jsonOk({ terhapus: true });
});
