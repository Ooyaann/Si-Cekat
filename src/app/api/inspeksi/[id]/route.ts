import { db } from '@/lib/db';
import { handleApi, jsonOk, ApiError } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';

type Params = { id: string };

/**
 * GET /api/inspeksi/[id] — detail lengkap satu inspeksi (31 item, tanda
 * tangan, data supir & kendaraan). Supir hanya boleh melihat miliknya.
 */
export const GET = handleApi<Params>(async (_req, ctx) => {
  const session = await requireAuth();
  const { id } = await ctx.params;

  const inspeksi = await db.inspeksi.findUnique({
    where: { id },
    include: {
      items: { orderBy: { itemKode: 'asc' } },
      supir: {
        select: {
          id: true,
          kode: true,
          nomorSIM: true,
          tipeSIM: true,
          user: { select: { nama: true } },
        },
      },
      kendaraan: {
        select: {
          id: true,
          kode: true,
          nomorPolisi: true,
          namaPO: true,
          merk: true,
          model: true,
          tahun: true,
          kapasitas: true,
          dokumen: { select: { jenis: true, nomor: true, berlakuSampai: true } },
        },
      },
      perbaikan: {
        select: { id: true, itemKode: true, deskripsi: true, status: true, tanggalSelesai: true },
      },
    },
  });
  if (!inspeksi) throw new ApiError(404, 'Inspeksi tidak ditemukan');

  if (session.role === 'SUPIR' && inspeksi.supirId !== session.supirId) {
    throw new ApiError(403, 'Anda tidak berhak melihat inspeksi ini');
  }

  return jsonOk(inspeksi);
});
