import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { normalizeMobile } from '@/lib/phone';
import { cols } from '@/lib/server/db';
import { HttpError, readJson, route } from '@/lib/server/http';
import { publicUser, setSessionCookie } from '@/lib/server/session';
import { HOME_OF } from '@/lib/auth/routes';

export const runtime = 'nodejs';

const MAX_TRIES = 5;
const LOCK_MS = 15 * 60 * 1000;
/** compared against when the number has no account, so the reply takes the same time either way */
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8.Y3bFt0lOMUdLFn5yQzJ6nEt0D9Ou';

const body = z.object({ phone: z.string().max(20), password: z.string().min(1).max(200) });

export const POST = route(async (req) => {
  const { phone: rawPhone, password } = await readJson(req, body);
  const phone = normalizeMobile(rawPhone);
  if (!phone) throw new HttpError(400, 'invalid_phone');

  const { users, loginAttempts } = await cols();
  const now = new Date();
  const attempt = await loginAttempts.findOne({ _id: phone });
  if (attempt?.lockedUntil && attempt.lockedUntil > now) {
    throw new HttpError(429, 'locked', { retryAfter: Math.ceil((attempt.lockedUntil.getTime() - now.getTime()) / 1000) });
  }

  const user = await users.findOne({ phone });
  const good = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !good) {
    const count = (attempt?.count ?? 0) + 1;
    const lock = count >= MAX_TRIES;
    await loginAttempts.updateOne(
      { _id: phone },
      { $set: { count: lock ? 0 : count, lockedUntil: lock ? new Date(now.getTime() + LOCK_MS) : null, updatedAt: now } },
      { upsert: true },
    );
    if (lock) throw new HttpError(429, 'locked', { retryAfter: LOCK_MS / 1000 });
    throw new HttpError(401, 'invalid_credentials', { triesLeft: MAX_TRIES - count });
  }
  if (!user.active) throw new HttpError(403, 'account_inactive');

  await Promise.all([loginAttempts.deleteOne({ _id: phone }), users.updateOne({ _id: user._id }, { $set: { lastLoginAt: now } })]);
  const res = NextResponse.json({ user: publicUser(user), home: user.mustChangePassword ? '/change-password' : HOME_OF[user.role] });
  await setSessionCookie(res, user);
  return res;
});
