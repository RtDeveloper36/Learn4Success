import { NextResponse } from 'next/server';
import { route } from '@/lib/server/http';
import { clearSessionCookie } from '@/lib/server/session';

export const runtime = 'nodejs';

export const POST = route(async () => {
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
});
