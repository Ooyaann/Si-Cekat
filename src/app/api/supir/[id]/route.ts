import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { hashPassword } from '@/lib/auth/password';
import { supirUpdateSchema } from '@/lib/validators/supir';
import { catatAudit } from '@/lib/audit';

type Params = { id: string };

/** GET /api/supir/[id] — detail supir + ringkasan inspeksi terakhir (admin). */
export const GET = handleApi<Params>(async (_req, ctx) => {
  await requireAuth(AREA_ADMIN);
  const { id } = await ctx.params;

  const supir = await db.supir.findUnique({
    where: { id },
    include: {
      user: { select: { nama: true, username: true } },
      kendaraanAktif: { select: { id: true, kode: true, nomorPolisi: true, namaPO: true, merk: true, model: true } },
      inspeksi: {
        orderBy: { waktuSubmit: 'desc' },
        take: 10,
        select: {
          id: true,
          nomor: true,
          tanggal: true,
          statusFinal: true,
          skorPersen: true,
          kendaraan: { select: { nomorPolisi: true } },
        },
      },
      _count: { select: { inspeksi: true } },
    },
  });
  if (!supir) throw new ApiError(404, 'Supir tidak ditemukan');

  return jsonOk(supir);
});

/** PATCH /api/supir/[id] — perbarui data supir; PIN hanya diganti bila dikirim (admin). */
export const PATCH = handleApi<Params>(async (req, ctx) => {
  const session = await requireAuth(AREA_ADMIN);
  const { id } = await ctx.params;
  const input = supirUpdateSchema.parse(await readJson(req));

  const ada = await db.supir.findUnique({ where: { id }, select: { id: true } });
  if (!ada) throw new ApiError(404, 'Supir tidak ditemukan');

  const dataUser: { nama?: string; passwordHash?: string } = {};
  if (input.nama !== undefined) dataUser.nama = input.nama;
  if (input.pin !== undefined) dataUser.passwordHash = await hashPassword(input.pin);

  const supir = await db.supir.update({
    where: { id },
    data: {
      ...(input.nomorSIM !== undefined ? { nomorSIM: input.nomorSIM } : {}),
      ...(input.tipeSIM !== undefined ? { tipeSIM: input.tipeSIM } : {}),
      ...(input.masaBerlakuSIM !== undefined ? { masaBerlakuSIM: input.masaBerlakuSIM } : {}),
      ...(input.tanggalLahir !== undefined ? { tanggalLahir: input.tanggalLahir } : {}),
      ...(input.telepon !== undefined ? { telepon: input.telepon } : {}),
      ...(input.alamat !== undefined ? { alamat: input.alamat } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.kendaraanAktifId !== undefined
        ? {
            kendaraanAktif: input.kendaraanAktifId
              ? { connect: { id: input.kendaraanAktifId } }
              : { disconnect: true },
          }
        : {}),
      ...(Object.keys(dataUser).length > 0 ? { user: { update: dataUser } } : {}),
    },
    include: {
      user: { select: { nama: true, username: true } },
      kendaraanAktif: { select: { id: true, kode: true, nomorPolisi: true } },
    },
  });

  await catatAudit({
    userId: session.id,
    aksi: 'UPDATE',
    entitas: 'supir',
    entitasId: id,
    detail: { field: Object.keys(input).filter((k) => k !== 'pin'), gantiPin: input.pin !== undefined },
  });

  return jsonOk(supir);
});

/**
 * DELETE /api/supir/[id] — hapus supir + akunnya (admin).
 * Supir yang punya riwayat inspeksi tidak bisa dihapus (jejak transparansi);
 * nonaktifkan saja lewat PATCH status.
 */
export const DELETE = handleApi<Params>(async (_req, ctx) => {
  // Hapus permanen hanya untuk supervisor
  const session = await requireAuth('ADMIN');
  const { id } = await ctx.params;

  const supir = await db.supir.findUnique({
    where: { id },
    select: { userId: true, kode: true, _count: { select: { inspeksi: true } } },
  });
  if (!supir) throw new ApiError(404, 'Supir tidak ditemukan');
  if (supir._count.inspeksi > 0) {
    throw new ApiError(
      409,
      'Supir memiliki riwayat inspeksi sehingga tidak bisa dihapus — nonaktifkan akunnya saja',
    );
  }

  // Menghapus user akan ikut menghapus profil supir (cascade)
  await db.user.delete({ where: { id: supir.userId } });

  await catatAudit({
    userId: session.id,
    aksi: 'DELETE',
    entitas: 'supir',
    entitasId: id,
    detail: { kode: supir.kode },
  });

  return jsonOk({ terhapus: true });
});
