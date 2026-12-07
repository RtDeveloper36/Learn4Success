import { ObjectId } from 'mongodb';
import { cols } from '@/lib/server/db';
import { HttpError, ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { planOut } from '@/lib/server/serialize';
import { planInput } from '@/lib/schemas';

export const runtime = 'nodejs';

export const GET = route(async (req) => {
  await requireOwner(req);
  const { plans } = await cols();
  return ok({ plans: (await plans.find().sort({ sort: 1, createdAt: 1 }).toArray()).map(planOut) });
});

export const POST = route(async (req) => {
  await requireOwner(req);
  const input = await readJson(req, planInput);
  const { plans, shifts } = await cols();
  const shiftId = input.shiftId ? new ObjectId(input.shiftId) : null;
  if (shiftId && !(await shifts.countDocuments({ _id: shiftId }))) throw new HttpError(400, 'unknown_shift');
  const now = new Date();
  const doc = { _id: new ObjectId(), ...input, shiftId, sort: await plans.countDocuments(), createdAt: now, updatedAt: now };
  await plans.insertOne(doc);
  return ok({ plan: planOut(doc) }, 201);
});
