import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/auth/token';
import { redirectFor } from '@/lib/auth/routes';

/**
 * Sends people to the right place by role: not logged in → /login, a student opening /owner → /me,
 * the owner opening /me → /owner. Only checks the cookie's signature; every API route checks again.
 */
export async function proxy(req: NextRequest) {
  const claims = await verifySession(req.cookies.get(SESSION_COOKIE)?.value, process.env.AUTH_SECRET);
  const target = redirectFor(req.nextUrl.pathname, req.nextUrl.searchParams, claims);
  if (!target) return NextResponse.next();
  return NextResponse.redirect(new URL(target, req.url));
}

export const config = {
  matcher: ['/', '/login', '/change-password', '/owner/:path*', '/me/:path*'],
};
