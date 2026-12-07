/**
 * Session token: a signed JWT (HS256) in an httpOnly cookie. Uses only `jose`, so it also runs in
 * the proxy (middleware). The proxy only checks the signature; API routes also check the user in
 * MongoDB (tokenVersion and active) on every call.
 */
import { SignJWT, jwtVerify } from 'jose';

export type Role = 'owner' | 'student';
export const SESSION_COOKIE = 'l4s_session';
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 days, in seconds

export interface SessionClaims {
  /** user id */
  sub: string;
  role: Role;
  /** token version; must match users.tokenVersion */
  tv: number;
  /** must change password before using the app */
  mcp: boolean;
}

const key = (secret: string) => new TextEncoder().encode(secret);

export async function signSession(c: SessionClaims, secret: string): Promise<string> {
  return new SignJWT({ role: c.role, tv: c.tv, mcp: c.mcp })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(c.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key(secret));
}

export async function verifySession(token: string | undefined, secret: string | undefined): Promise<SessionClaims | null> {
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ['HS256'] });
    const role = payload.role;
    if (typeof payload.sub !== 'string' || (role !== 'owner' && role !== 'student') || typeof payload.tv !== 'number') return null;
    return { sub: payload.sub, role, tv: payload.tv, mcp: payload.mcp === true };
  } catch {
    return null;
  }
}
