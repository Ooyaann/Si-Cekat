import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { gantiPasswordSchema } from '@/lib/validators/auth';
import { catatAudit } from '@/lib/audit';

/** Ganti password (admin) / PIN (supir) milik sendiri. */
export const POST = handleApi(async (req) => {
  const session = await requireAuth();
  const { passwordLama, passwordBaru } = gantiPasswordSchema.parse(await readJson(req));

  const user = await db.user.findUnique({ where: { id: session.id } });
  if (!user) throw new ApiError(401, 'Akun tidak ditemukan');

  if (!(await verifyPassword(passwordLama, user.passwordHash))) {
    throw new ApiError(400, 'Password lama tidak cocok');
  }
  if (session.role === 'SUPIR' && !/^\d{4,6}$/.test(passwordBaru)) {
    throw new ApiError(422, 'PIN supir harus 4-6 digit angka');
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(passwordBaru) },
  });
  await catatAudit({ userId: user.id, aksi: 'GANTI_PASSWORD', entitas: 'auth' });

  return jsonOk({ berhasil: true });
});
