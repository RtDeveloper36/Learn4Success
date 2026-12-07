/**
 * Who may open which page. Pure function, used by proxy.ts and covered by tests.
 * The server checks the role again on every API call (lib/server/session.ts); this only decides redirects.
 */
import type { Role, SessionClaims } from './token';

export const HOME_OF: Record<Role, string> = { owner: '/owner', student: '/me' };
export const LOGIN_PATH = '/login';
export const CHANGE_PASSWORD_PATH = '/change-password';

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Returns the path to redirect to, or null to let the request through. */
export function redirectFor(path: string, search: URLSearchParams, s: Pick<SessionClaims, 'role' | 'mcp'> | null): string | null {
  const ownerArea = under(path, '/owner');
  const studentArea = under(path, '/me');

  if (ownerArea || studentArea) {
    if (!s) return `${LOGIN_PATH}?next=${encodeURIComponent(path)}`;
    if (s.mcp) return CHANGE_PASSWORD_PATH;
    if (ownerArea && s.role !== 'owner') return HOME_OF[s.role];
    if (studentArea && s.role !== 'student') return HOME_OF[s.role];
    return null;
  }
  if (path === CHANGE_PASSWORD_PATH) return s ? null : LOGIN_PATH;
  if (path === LOGIN_PATH) return s ? (s.mcp ? CHANGE_PASSWORD_PATH : HOME_OF[s.role]) : null;
  // the installed app opens at /?source=app: send a logged-in user straight to their home
  if (path === '/' && search.get('source') === 'app' && s) return s.mcp ? CHANGE_PASSWORD_PATH : HOME_OF[s.role];
  return null;
}

/** A "next" target after login is only followed when it is a page of that user's own area. */
export function safeNext(next: string | null | undefined, role: Role): string {
  const home = HOME_OF[role];
  if (!next || !next.startsWith('/') || next.startsWith('//')) return home;
  return under(next.split('?')[0], home) ? next : home;
}
