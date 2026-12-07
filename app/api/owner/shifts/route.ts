import { ObjectId } from 'mongodb';
import { cols } from '@/lib/server/db';
import { ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { shiftOut } from '@/lib/server/serialize';
import { shiftInput } from '@/lib/schemas';

export const runtime = 'nodejs';

export const GET = route(async (req) => {
  await requireOwner(req);
  const { shifts } = await cols();
  return ok({ shifts: (await shifts.find().sort({ sort: 1, createdAt: 1 }).toArray()).map(shiftOut) });
});

export const POST = route(async (req) => {
  await requireOwner(req);
  const input = await readJson(req, shiftInput);
  const { shifts } = await cols();
  const now = new Date();
  const sort = input.sort ?? (await shifts.countDocuments());
  const doc = { _id: new ObjectId(), ...input, sort, createdAt: now, updatedAt: now };
  await shifts.insertOne(doc);
  return ok({ shift: shiftOut(doc) }, 201);
});
