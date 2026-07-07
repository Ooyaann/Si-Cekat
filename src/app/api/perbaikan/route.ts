import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { perbaikanCreateSchema } from '@/lib/validators/perbaikan';
import { ITEM_BY_KODE } from '@/lib/inspeksi/form-items';
import { catatAudit } from '@/lib/audit';

const INCLUDE_PERBAIKAN = {
  kendaraan: { select: { id: true, kode: true, nomorPolisi: true, namaPO: true } },
  inspeksi: { select: { id: true, nomor: true, statusFinal: true } },
  dicatatOleh: { select: { nama: true } },
} as const;

/** GET /api/perbaikan — log perbaikan (admin). ?status=MENUNGGU|SELESAI */
export const GET = handleApi(async (req) => {
  await requireAuth(AREA_ADMIN);
  const url = new URL(req.url);
  const status = url.searchParams.get('status');

  const rows = await db.perbaikan.findMany({
    where: status === 'MENUNGGU' || status === 'SELESAI' ? { status } : {},
    include: INCLUDE_PERBAIKAN,
    orderBy: { createdAt: 'desc' },
  });

  return jsonOk(rows);
});

/** POST /api/perbaikan — catat tindakan perbaikan baru (admin). */
export const POST = handleApi(async (req) => {
  const session = await requireAuth(AREA_ADMIN);
  const input = perbaikanCreateSchema.parse(await readJson(req));

  const kendaraan = await db.kendaraan.findUnique({
    where: { id: input.kendaraanId },
    select: { id: true },
  });
  if (!kendaraan) throw new ApiError(404, 'Kendaraan tidak ditemukan');

  if (input.itemKode && !ITEM_BY_KODE.has(input.itemKode)) {
    throw new ApiError(422, `Kode parameter uji tidak dikenal: ${input.itemKode}`);
  }
  if (input.inspeksiId) {
    const inspeksi = await db.inspeksi.findUnique({
      where: { id: input.inspeksiId },
      select: { kendaraanId: true },
    });
    if (!inspeksi) throw new ApiError(404, 'Inspeksi rujukan tidak ditemukan');
    if (inspeksi.kendaraanId !== input.kendaraanId) {
      throw new ApiError(422, 'Inspeksi rujukan bukan milik kendaraan tersebut');
    }
  }

  const perbaikan = await db.perbaikan.create({
    data: {
      kendaraanId: input.kendaraanId,
      inspeksiId: input.inspeksiId ?? undefined,
      itemKode: input.itemKode ?? undefined,
      deskripsi: input.deskripsi,
      catatan: input.catatan ?? undefined,
      dicatatOlehId: session.id,
    },
    include: INCLUDE_PERBAIKAN,
  });

  await catatAudit({
    userId: session.id,
    aksi: 'CREATE',
    entitas: 'perbaikan',
    entitasId: perbaikan.id,
    detail: { deskripsi: input.deskripsi },
  });

  return jsonOk(perbaikan, { status: 201 });
});
