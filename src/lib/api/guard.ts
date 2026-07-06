import { getSession, type SessionUser } from '@/lib/auth/session';
import { ApiError } from '@/lib/api/http';

/**
 * Pastikan request memiliki session yang sah; opsional batasi ke satu role.
 * Dipakai di SETIAP route handler — middleware hanya lapis pertama.
 */
export async function requireAuth(role?: SessionUser['role']): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new ApiError(401, 'Sesi tidak ditemukan — silakan login ulang');
  }
  if (role && session.role !== role) {
    throw new ApiError(403, 'Anda tidak memiliki akses ke sumber daya ini');
  }
  return session;
}
