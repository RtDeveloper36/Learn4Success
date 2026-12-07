/**
 * Sub-folder the site is served from. Empty on Netlify, localhost and a custom domain, which is
 * how this app is deployed now that it has a server. Kept so a sub-folder can still be set with
 * NEXT_PUBLIC_BASE_PATH if ever needed.
 *
 * Next.js adds it automatically to <Link>, router.push and /_next assets; use withBase()
 * for plain strings such as <img src>, <a href>, fetch() and location.replace().
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');

export function withBase(path: string): string {
  return `${BASE_PATH}${path}`;
}
