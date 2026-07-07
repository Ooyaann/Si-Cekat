import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken, type SessionUser } from '@/lib/auth/token';

/** Halaman khusus supervisor — petugas dialihkan ke dashboard. */
const HALAMAN_SUPERVISOR = ['/admin/pengaturan', '/admin/akun', '/admin/audit'];

/**
 * Lapis pertama proteksi halaman (route API punya guard sendiri di tiap handler):
 * - /admin/** untuk ADMIN & PETUGAS (halaman sistem hanya ADMIN)
 * - /supir/** hanya SUPIR
 * - pengguna yang sudah login diarahkan keluar dari /login
 */
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const dashboardUntuk = (role: SessionUser['role']) =>
    role === 'SUPIR' ? '/supir/dashboard' : '/admin/dashboard';

  const areaAdmin = pathname.startsWith('/admin');
  const areaSupir = pathname.startsWith('/supir');

  if (areaAdmin || areaSupir) {
    if (!session) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('dari', pathname);
      return NextResponse.redirect(loginUrl);
    }
    const bolehMasuk = areaSupir
      ? session.role === 'SUPIR'
      : session.role === 'ADMIN' || session.role === 'PETUGAS';
    if (!bolehMasuk) {
      return NextResponse.redirect(new URL(dashboardUntuk(session.role), req.url));
    }
    if (
      session.role === 'PETUGAS' &&
      HALAMAN_SUPERVISOR.some((halaman) => pathname.startsWith(halaman))
    ) {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }
    return NextResponse.next();
  }

  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL(dashboardUntuk(session.role), req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/supir/:path*', '/login'],
};
