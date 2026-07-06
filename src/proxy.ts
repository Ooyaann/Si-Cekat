import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/token';

/**
 * Lapis pertama proteksi halaman (route API punya guard sendiri di tiap handler):
 * - /admin/** hanya ADMIN, /supir/** hanya SUPIR
 * - pengguna yang sudah login diarahkan keluar dari /login
 */
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const dashboardUntuk = (role: 'ADMIN' | 'SUPIR') =>
    role === 'ADMIN' ? '/admin/dashboard' : '/supir/dashboard';

  const butuhRole = pathname.startsWith('/admin')
    ? ('ADMIN' as const)
    : pathname.startsWith('/supir')
      ? ('SUPIR' as const)
      : null;

  if (butuhRole) {
    if (!session) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('dari', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== butuhRole) {
      return NextResponse.redirect(new URL(dashboardUntuk(session.role), req.url));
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
