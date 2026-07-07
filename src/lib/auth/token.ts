import { SignJWT, jwtVerify } from 'jose';

/**
 * Penandatanganan & verifikasi JWT session — TANPA dependensi next/headers,
 * supaya bisa dipakai baik di route handler (Node) maupun middleware (Edge).
 */
export interface SessionUser {
  /** users.id */
  id: string;
  role: 'ADMIN' | 'PETUGAS' | 'SUPIR';
  nama: string;
  username: string;
  /** supir.id — hanya terisi untuk role SUPIR */
  supirId?: string;
}

export const SESSION_COOKIE = 'sicekat_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 jam (satu shift kerja)

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET belum diisi (minimal 32 karakter) — cek file .env');
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    role: user.role,
    nama: user.nama,
    username: user.username,
    supirId: user.supirId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !payload.role) return null;
    return {
      id: payload.sub,
      role: payload.role as SessionUser['role'],
      nama: (payload.nama as string) ?? '',
      username: (payload.username as string) ?? '',
      supirId: (payload.supirId as string | undefined) ?? undefined,
    };
  } catch {
    return null; // token kedaluwarsa / tidak valid
  }
}
