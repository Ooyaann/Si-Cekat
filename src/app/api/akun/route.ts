import { z } from 'zod';
import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';
import { hashPassword } from '@/lib/auth/password';
import { catatAudit } from '@/lib/audit';

export const akunAdminCreateSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_.-]{3,30}$/, 'Username 3-30 karakter: huruf/angka/titik/strip/garis bawah'),
  password: z.string().min(6, 'Password minimal 6 karakter').max(100),
  role: z.enum(['ADMIN', 'PETUGAS']).default('PETUGAS'),
});

const SELECT_AKUN = {
  id: true,
  username: true,
  nama: true,
  role: true,
  createdAt: true,
  terkunciSampai: true,
} as const;

/** GET /api/akun — daftar akun supervisor & petugas. */
export const GET = handleApi(async () => {
  await requireAuth('ADMIN');
  const rows = await db.user.findMany({
    where: { role: { in: ['ADMIN', 'PETUGAS'] } },
    select: SELECT_AKUN,
    orderBy: { createdAt: 'asc' },
  });
  return jsonOk(rows);
});

/** POST /api/akun — tambah supervisor/petugas baru. */
export const POST = handleApi(async (req) => {
  const session = await requireAuth('ADMIN');
  const input = akunAdminCreateSchema.parse(await readJson(req));

  const akun = await db.user.create({
    data: {
      username: input.username,
      nama: input.nama,
      passwordHash: await hashPassword(input.password),
      role: input.role,
    },
    select: SELECT_AKUN,
  });

  await catatAudit({
    userId: session.id,
    aksi: 'CREATE',
    entitas: 'akun-admin',
    entitasId: akun.id,
    detail: { username: akun.username, nama: akun.nama },
  });

  return jsonOk(akun, { status: 201 });
});
