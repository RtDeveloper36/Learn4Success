import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { passwordProblem } from '@/lib/auth/password';
import { HOME_OF } from '@/lib/auth/routes';
import { cols } from '@/lib/server/db';
import { HttpError, readJson, route } from '@/lib/server/http';
import { publicUser, requireUser, setSessionCookie } from '@/lib/server/session';

export const runtime = 'nodejs';

const body = z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(1).max(200) });

/** Change own password. Also used for the forced change after a temporary password. Logs out every other device. */
export const POST = route(async (req) => {
  const user = await requireUser(req, undefined, { allowMustChange: true });
  const { currentPassword, newPassword } = await readJson(req, body);
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new HttpError(400, 'wrong_current_password');
  const problem = passwordProblem(newPassword, user.phone);
  if (problem) throw new HttpError(400, `password_${problem}`);
  if (await bcrypt.compare(newPassword, user.passwordHash)) throw new HttpError(400, 'password_same_as_old');

  const { users } = await cols();
  const updated = await users.findOneAndUpdate(
    { _id: user._id },
    { $set: { passwordHash: await bcrypt.hash(newPassword, 10), mustChangePassword: false, updatedAt: new Date() }, $inc: { tokenVersion: 1 } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new HttpError(401, 'unauthorized');
  const res = NextResponse.json({ user: publicUser(updated), home: HOME_OF[updated.role] });
  await setSessionCookie(res, updated);
  return res;
});
