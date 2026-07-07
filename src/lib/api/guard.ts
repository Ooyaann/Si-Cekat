import { getSession, type SessionUser } from '@/lib/auth/session';
import { ApiError } from '@/lib/api/http';

type Role = SessionUser['role'];

/** Role yang boleh mengakses area portal admin (baca & operasional harian). */
export const AREA_ADMIN: Role[] = ['ADMIN', 'PETUGAS'];

/**
 * Pastikan request memiliki session yang sah; opsional batasi ke satu role
 * atau daftar role. Dipakai di SETIAP route handler — middleware hanya lapis
 * pertama.
 *
 * Konvensi: requireAuth(AREA_ADMIN) untuk operasional admin;
 * requireAuth('ADMIN') untuk aksi supervisor (pengaturan, akun, audit, hapus).
 */
export async function requireAuth(role?: Role | Role[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new ApiError(401, 'Sesi tidak ditemukan — silakan login ulang');
  }
  if (role) {
    const diizinkan = Array.isArray(role) ? role : [role];
    if (!diizinkan.includes(session.role)) {
      throw new ApiError(403, 'Anda tidak memiliki akses ke sumber daya ini');
    }
  }
  return session;
}
