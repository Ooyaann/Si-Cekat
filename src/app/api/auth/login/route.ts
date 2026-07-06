import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { verifyPassword } from '@/lib/auth/password';
import { createSession, type SessionUser } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validators/auth';
import { catatAudit } from '@/lib/audit';

/** Cari supir berdasarkan kode (DRV-0001) atau nomor SIM (dengan/tanpa tanda hubung). */
async function cariSupir(identifier: string) {
  const langsung = await db.supir.findFirst({
    where: {
      OR: [{ kode: identifier.toUpperCase() }, { nomorSIM: identifier }],
    },
    include: { user: true },
  });
  if (langsung) return langsung;

  // Fallback: cocokkan nomor SIM dengan mengabaikan tanda baca
  const digit = identifier.replace(/\D/g, '');
  if (digit.length < 5) return null;
  const kandidat = await db.supir.findMany({
    select: { id: true, nomorSIM: true },
  });
  const cocok = kandidat.find((s) => s.nomorSIM.replace(/\D/g, '') === digit);
  if (!cocok) return null;
  return db.supir.findUnique({ where: { id: cocok.id }, include: { user: true } });
}

export const POST = handleApi(async (req) => {
  const { mode, identifier, password } = loginSchema.parse(await readJson(req));

  let sessionUser: SessionUser;

  if (mode === 'admin') {
    const user = await db.user.findUnique({ where: { username: identifier } });
    const sah = user && user.role === 'ADMIN' && (await verifyPassword(password, user.passwordHash));
    if (!sah) throw new ApiError(401, 'Username atau password salah');
    sessionUser = { id: user.id, role: 'ADMIN', nama: user.nama, username: user.username };
  } else {
    const supir = await cariSupir(identifier);
    const sah = supir && (await verifyPassword(password, supir.user.passwordHash));
    if (!sah) throw new ApiError(401, 'ID/Nomor SIM atau PIN salah');
    if (supir.status !== 'AKTIF') {
      throw new ApiError(403, 'Akun supir sudah dinonaktifkan — hubungi admin');
    }
    sessionUser = {
      id: supir.user.id,
      role: 'SUPIR',
      nama: supir.user.nama,
      username: supir.user.username,
      supirId: supir.id,
    };
  }

  await createSession(sessionUser);
  await catatAudit({ userId: sessionUser.id, aksi: 'LOGIN', entitas: 'auth' });

  return jsonOk(sessionUser);
});
