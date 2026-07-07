import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { verifyPassword } from '@/lib/auth/password';
import { createSession, type SessionUser } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validators/auth';
import { catatAudit } from '@/lib/audit';

// Perlindungan brute force: 5x gagal beruntun mengunci akun 15 menit
const MAKS_GAGAL = 5;
const DURASI_KUNCI_MS = 15 * 60 * 1000;

function pastikanTidakTerkunci(user: { terkunciSampai: Date | null }): void {
  if (user.terkunciSampai && user.terkunciSampai.getTime() > Date.now()) {
    const sisaMenit = Math.ceil((user.terkunciSampai.getTime() - Date.now()) / 60_000);
    throw new ApiError(
      429,
      `Terlalu banyak percobaan gagal — akun dikunci sementara, coba lagi dalam ${sisaMenit} menit`,
    );
  }
}

async function catatLoginGagal(userId: string, gagalSebelumnya: number): Promise<void> {
  const gagal = gagalSebelumnya + 1;
  const terkunci = gagal >= MAKS_GAGAL;
  await db.user.update({
    where: { id: userId },
    data: {
      gagalLogin: terkunci ? 0 : gagal,
      terkunciSampai: terkunci ? new Date(Date.now() + DURASI_KUNCI_MS) : null,
    },
  });
}

async function catatLoginSukses(user: { id: string; gagalLogin: number; terkunciSampai: Date | null }): Promise<void> {
  if (user.gagalLogin === 0 && !user.terkunciSampai) return;
  await db.user.update({
    where: { id: user.id },
    data: { gagalLogin: 0, terkunciSampai: null },
  });
}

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
    // Tab "Petugas Admin" melayani supervisor (ADMIN) dan petugas (PETUGAS)
    const user = await db.user.findUnique({ where: { username: identifier } });
    if (!user || user.role === 'SUPIR') throw new ApiError(401, 'Username atau password salah');
    pastikanTidakTerkunci(user);
    if (!(await verifyPassword(password, user.passwordHash))) {
      await catatLoginGagal(user.id, user.gagalLogin);
      throw new ApiError(401, 'Username atau password salah');
    }
    await catatLoginSukses(user);
    sessionUser = { id: user.id, role: user.role, nama: user.nama, username: user.username };
  } else {
    const supir = await cariSupir(identifier);
    if (!supir) throw new ApiError(401, 'ID/Nomor SIM atau PIN salah');
    pastikanTidakTerkunci(supir.user);
    if (!(await verifyPassword(password, supir.user.passwordHash))) {
      await catatLoginGagal(supir.user.id, supir.user.gagalLogin);
      throw new ApiError(401, 'ID/Nomor SIM atau PIN salah');
    }
    if (supir.status !== 'AKTIF') {
      throw new ApiError(403, 'Akun supir sudah dinonaktifkan — hubungi admin');
    }
    await catatLoginSukses(supir.user);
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
