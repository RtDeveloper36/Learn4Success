import type { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type Role } from '@/lib/auth/token';
import { cols } from './db';
import { env } from './env';
import { HttpError } from './http';
import type { UserDoc } from './models';

/** The logged-in user, checked against MongoDB (token version, still active), or null. */
export async function currentUser(req: NextRequest): Promise<UserDoc | null> {
  const claims = await verifySession(req.cookies.get(SESSION_COOKIE)?.value, env().AUTH_SECRET);
  if (!claims || !ObjectId.isValid(claims.sub)) return null;
  const { users } = await cols();
  const user = await users.findOne({ _id: new ObjectId(claims.sub) });
  if (!user || !user.active || user.tokenVersion !== claims.tv || user.role !== claims.role) return null;
  return user;
}

/**
 * Every API route calls this. Throws 401 when not logged in, 403 for the wrong role, and 403
 * password_change_required until a temporary password has been changed.
 */
export async function requireUser(req: NextRequest, role?: Role, opts: { allowMustChange?: boolean } = {}): Promise<UserDoc> {
  const user = await currentUser(req);
  if (!user) throw new HttpError(401, 'unauthorized');
  if (role && user.role !== role) throw new HttpError(403, 'forbidden');
  if (user.mustChangePassword && !opts.allowMustChange) throw new HttpError(403, 'password_change_required');
  return user;
}

export const requireOwner = (req: NextRequest) => requireUser(req, 'owner');

export async function setSessionCookie(res: NextResponse, user: Pick<UserDoc, '_id' | 'role' | 'tokenVersion' | 'mustChangePassword'>) {
  const token = await signSession({ sub: String(user._id), role: user.role, tv: user.tokenVersion, mcp: user.mustChangePassword }, env().AUTH_SECRET);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
}

/** What the client may know about a user (never the hash). */
export function publicUser(u: UserDoc) {
  return { id: String(u._id), role: u.role, phone: u.phone, mustChangePassword: u.mustChangePassword };
}
