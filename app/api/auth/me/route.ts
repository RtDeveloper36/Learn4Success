import { ok, route } from '@/lib/server/http';
import { publicUser, requireUser } from '@/lib/server/session';

export const runtime = 'nodejs';

export const GET = route(async (req) => {
  const user = await requireUser(req, undefined, { allowMustChange: true });
  return ok({ user: publicUser(user) });
});
