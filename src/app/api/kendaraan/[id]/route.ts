import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { kendaraanUpdateSchema } from '@/lib/validators/kendaraan';
import { catatAudit } from '@/lib/audit';

type Params = { id: string };

const JENIS_DOKUMEN = ['STUK', 'KP_REGULER', 'KP_CADANGAN', 'ASURANSI'] as const;

/** GET /api/kendaraan/[id] — detail armada + dokumen + riwayat inspeksi terakhir (admin). */
export const GET = handleApi<Params>(async (_req, ctx) => {
  await requireAuth(AREA_ADMIN);
  const { id } = await ctx.params;

  const kendaraan = await db.kendaraan.findUnique({
    where: { id },
    include: {
      dokumen: true,
      supirAktif: { select: { id: true, kode: true, user: { select: { nama: true } } } },
      inspeksi: {
        orderBy: { waktuSubmit: 'desc' },
        take: 10,
        select: {
          id: true,
          nomor: true,
          tanggal: true,
          statusFinal: true,
          skorPersen: true,
          supir: { select: { kode: true, user: { select: { nama: true } } } },
        },
      },
      perbaikan: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, deskripsi: true, status: true, itemKode: true, createdAt: true, tanggalSelesai: true },
      },
      _count: { select: { inspeksi: true } },
    },
  });
  if (!kendaraan) throw new ApiError(404, 'Kendaraan tidak ditemukan');

  return jsonOk(kendaraan);
});

/** PATCH /api/kendaraan/[id] — perbarui data armada; dokumen di-upsert per jenis (admin). */
export const PATCH = handleApi<Params>(async (req, ctx) => {
  const session = await requireAuth(AREA_ADMIN);
  const { id } = await ctx.params;
  const input = kendaraanUpdateSchema.parse(await readJson(req));

  const ada = await db.kendaraan.findUnique({ where: { id }, select: { id: true } });
  if (!ada) throw new ApiError(404, 'Kendaraan tidak ditemukan');

  const { dokumen, ...fields } = input;

  const kendaraan = await db.$transaction(async (tx) => {
    if (dokumen) {
      for (const jenis of JENIS_DOKUMEN) {
        const isi = dokumen[jenis];
        if (!isi) continue;
        await tx.dokumenKendaraan.upsert({
          where: { kendaraanId_jenis: { kendaraanId: id, jenis } },
          create: {
            kendaraanId: id,
            jenis,
            nomor: isi.nomor ?? undefined,
            berlakuSampai: isi.berlakuSampai ?? undefined,
          },
          update: {
            nomor: isi.nomor ?? undefined,
            berlakuSampai: isi.berlakuSampai ?? undefined,
          },
        });
      }
    }

    return tx.kendaraan.update({
      where: { id },
      data: {
        ...(fields.nomorPolisi !== undefined ? { nomorPolisi: fields.nomorPolisi } : {}),
        ...(fields.namaPO !== undefined ? { namaPO: fields.namaPO } : {}),
        ...(fields.merk !== undefined ? { merk: fields.merk } : {}),
        ...(fields.model !== undefined ? { model: fields.model } : {}),
        ...(fields.tahun !== undefined ? { tahun: fields.tahun } : {}),
        ...(fields.kapasitas !== undefined ? { kapasitas: fields.kapasitas } : {}),
        ...(fields.jenisAngkutan !== undefined ? { jenisAngkutan: fields.jenisAngkutan } : {}),
        ...(fields.trayek !== undefined ? { trayek: fields.trayek } : {}),
        ...(fields.lokasiPool !== undefined ? { lokasiPool: fields.lokasiPool } : {}),
        ...(fields.status !== undefined ? { status: fields.status } : {}),
      },
      include: { dokumen: true },
    });
  });

  await catatAudit({
    userId: session.id,
    aksi: 'UPDATE',
    entitas: 'kendaraan',
    entitasId: id,
    detail: { field: Object.keys(input) },
  });

  return jsonOk(kendaraan);
});

/**
 * DELETE /api/kendaraan/[id] — hapus armada (admin).
 * Armada dengan riwayat inspeksi tidak bisa dihapus — nonaktifkan saja.
 */
export const DELETE = handleApi<Params>(async (_req, ctx) => {
  // Hapus permanen hanya untuk supervisor
  const session = await requireAuth('ADMIN');
  const { id } = await ctx.params;

  const kendaraan = await db.kendaraan.findUnique({
    where: { id },
    select: { kode: true, nomorPolisi: true, _count: { select: { inspeksi: true } } },
  });
  if (!kendaraan) throw new ApiError(404, 'Kendaraan tidak ditemukan');
  if (kendaraan._count.inspeksi > 0) {
    throw new ApiError(
      409,
      'Armada memiliki riwayat inspeksi sehingga tidak bisa dihapus — nonaktifkan saja',
    );
  }

  await db.kendaraan.delete({ where: { id } });

  await catatAudit({
    userId: session.id,
    aksi: 'DELETE',
    entitas: 'kendaraan',
    entitasId: id,
    detail: { kode: kendaraan.kode, nomorPolisi: kendaraan.nomorPolisi },
  });

  return jsonOk({ terhapus: true });
});
