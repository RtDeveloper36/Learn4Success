import { describe, expect, it } from 'vitest';
import { redirectFor, safeNext } from '../lib/auth/routes';
import { signSession, verifySession } from '../lib/auth/token';
import { passwordProblem, tempPassword } from '../lib/auth/password';

const q = (s = '') => new URLSearchParams(s);
const owner = { role: 'owner' as const, mcp: false };
const student = { role: 'student' as const, mcp: false };

describe('role redirects', () => {
  it('sends logged-out visitors of private areas to login, keeping where they were going', () => {
    expect(redirectFor('/owner', q(), null)).toBe('/login?next=%2Fowner');
    expect(redirectFor('/owner/settings', q(), null)).toBe('/login?next=%2Fowner%2Fsettings');
    expect(redirectFor('/me', q(), null)).toBe('/login?next=%2Fme');
  });
  it('keeps each role in its own area', () => {
    expect(redirectFor('/owner/settings', q(), student)).toBe('/me');
    expect(redirectFor('/me', q(), owner)).toBe('/owner');
    expect(redirectFor('/owner', q(), owner)).toBeNull();
    expect(redirectFor('/me/fees', q(), student)).toBeNull();
  });
  it('does not treat look-alike paths as private areas', () => {
    expect(redirectFor('/owners', q(), null)).toBeNull();
    expect(redirectFor('/meet', q(), null)).toBeNull();
  });
  it('forces a password change first', () => {
    expect(redirectFor('/owner', q(), { role: 'owner', mcp: true })).toBe('/change-password');
    expect(redirectFor('/login', q(), { role: 'student', mcp: true })).toBe('/change-password');
    expect(redirectFor('/change-password', q(), { role: 'student', mcp: true })).toBeNull();
    expect(redirectFor('/change-password', q(), null)).toBe('/login');
  });
  it('sends logged-in users away from the login page and from the installed-app start URL', () => {
    expect(redirectFor('/login', q(), owner)).toBe('/owner');
    expect(redirectFor('/', q('source=app'), student)).toBe('/me');
    expect(redirectFor('/', q(), student)).toBeNull();
    expect(redirectFor('/', q('source=app'), null)).toBeNull();
  });
  it('follows "next" only inside the user’s own area', () => {
    expect(safeNext('/owner/settings?tab=seats', 'owner')).toBe('/owner/settings?tab=seats');
    expect(safeNext('/owner/settings', 'student')).toBe('/me');
    expect(safeNext('//evil.example', 'owner')).toBe('/owner');
    expect(safeNext('https://evil.example', 'owner')).toBe('/owner');
    expect(safeNext(null, 'student')).toBe('/me');
  });
});

describe('session token', () => {
  const secret = 'x'.repeat(40);
  it('round-trips the claims', async () => {
    const tok = await signSession({ sub: '65f000000000000000000001', role: 'owner', tv: 3, mcp: true }, secret);
    expect(await verifySession(tok, secret)).toEqual({ sub: '65f000000000000000000001', role: 'owner', tv: 3, mcp: true });
  });
  it('rejects a wrong secret, a tampered token or nothing', async () => {
    const tok = await signSession({ sub: 'a', role: 'student', tv: 0, mcp: false }, secret);
    expect(await verifySession(tok, 'y'.repeat(40))).toBeNull();
    const [h, p, s] = tok.split('.');
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, 'base64url').toString()), role: 'owner' })).toString('base64url');
    expect(await verifySession(`${h}.${forged}.${s}`, secret)).toBeNull();
    expect(await verifySession(undefined, secret)).toBeNull();
    expect(await verifySession(tok, undefined)).toBeNull();
  });
});

describe('passwords', () => {
  it('rejects short, trivial and phone-number passwords', () => {
    expect(passwordProblem('abc')).toBe('too_short');
    expect(passwordProblem('123456')).toBe('too_simple');
    expect(passwordProblem('aaaaaaa')).toBe('too_simple');
    expect(passwordProblem('9876543210', '9876543210')).toBe('too_simple');
    expect(passwordProblem('x'.repeat(73))).toBe('too_long');
    expect(passwordProblem('padhai@2026')).toBeNull();
  });
  it('makes 6-digit temporary passwords', () => {
    for (let i = 0; i < 50; i++) expect(tempPassword()).toMatch(/^[1-9]\d{5}$/);
  });
});
