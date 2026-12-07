import { NextResponse } from 'next/server';
import { cols } from '@/lib/server/db';
import { route } from '@/lib/server/http';
import { clearSessionCookie, requireUser } from '@/lib/server/session';

export const runtime = 'nodejs';

/** Ends every session of this account, on every device, including this one. */
export const POST = route(async (req) => {
  const user = await requireUser(req, undefined, { allowMustChange: true });
  const { users } = await cols();
  await users.updateOne({ _id: user._id }, { $inc: { tokenVersion: 1 }, $set: { updatedAt: new Date() } });
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
});
