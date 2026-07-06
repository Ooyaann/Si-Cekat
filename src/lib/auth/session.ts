import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

/**
 * Session berbasis JWT yang disimpan di httpOnly cookie.
 * Payload sengaja minimal — data profil lengkap selalu diambil dari DB.
 */
export interface SessionUser {
  /** users.id */
  id: string;
  role: 'ADMIN' | 'SUPIR';
  nama: string;
  username: string;
  /** supir.id — hanya terisi untuk role SUPIR */
  supirId?: string;
}

export const SESSION_COOKIE = 'sicekat_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 jam (satu shift kerja)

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

export async function createSession(user: SessionUser): Promise<void> {
  const token = await signSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
