import { z } from 'zod';
import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';
import { hashPassword } from '@/lib/auth/password';
import { catatAudit } from '@/lib/audit';

type Params = { id: string };

const akunAdminUpdateSchema = z.object({
  nama: z.string().trim().min(2).max(100).optional(),
  password: z.string().min(6, 'Password minimal 6 karakter').max(100).optional(),
});

/** PATCH /api/akun/[id] — ubah nama / reset password admin lain. */
export const PATCH = handleApi<Params>(async (req, ctx) => {
  const session = await requireAuth('ADMIN');
  const { id } = await ctx.params;
  const input = akunAdminUpdateSchema.parse(await readJson(req));

  const target = await db.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target || target.role === 'SUPIR') throw new ApiError(404, 'Akun admin tidak ditemukan');

  const akun = await db.user.update({
    where: { id },
    data: {
      ...(input.nama !== undefined ? { nama: input.nama } : {}),
      ...(input.password !== undefined
        ? { passwordHash: await hashPassword(input.password), gagalLogin: 0, terkunciSampai: null }
        : {}),
    },
    select: { id: true, username: true, nama: true, role: true, createdAt: true, terkunciSampai: true },
  });

  await catatAudit({
    userId: session.id,
    aksi: 'UPDATE',
    entitas: 'akun-admin',
    entitasId: id,
    detail: { field: Object.keys(input).filter((k) => k !== 'password'), resetPassword: !!input.password },
  });

  return jsonOk(akun);
});

/** DELETE /api/akun/[id] — hapus akun admin (bukan diri sendiri / admin terakhir). */
export const DELETE = handleApi<Params>(async (_req, ctx) => {
  const session = await requireAuth('ADMIN');
  const { id } = await ctx.params;

  if (id === session.id) {
    throw new ApiError(409, 'Tidak bisa menghapus akun yang sedang Anda pakai');
  }

  const target = await db.user.findUnique({ where: { id }, select: { role: true, username: true } });
  if (!target || target.role === 'SUPIR') throw new ApiError(404, 'Akun admin tidak ditemukan');

  if (target.role === 'ADMIN') {
    const jumlahSupervisor = await db.user.count({ where: { role: 'ADMIN' } });
    if (jumlahSupervisor <= 1) {
      throw new ApiError(409, 'Tidak bisa menghapus supervisor terakhir');
    }
  }

  await db.user.delete({ where: { id } });

  await catatAudit({
    userId: session.id,
    aksi: 'DELETE',
    entitas: 'akun-admin',
    entitasId: id,
    detail: { username: target.username },
  });

  return jsonOk({ terhapus: true });
});
