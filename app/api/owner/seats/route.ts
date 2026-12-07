import { ObjectId } from 'mongodb';
import { cols } from '@/lib/server/db';
import { HttpError, ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { seatOut } from '@/lib/server/serialize';
import type { SeatDoc } from '@/lib/server/models';
import { seatBulkInput } from '@/lib/schemas';

export const runtime = 'nodejs';

export const GET = route(async (req) => {
  await requireOwner(req);
  const { seats } = await cols();
  return ok({ seats: (await seats.find().sort({ sort: 1 }).toArray()).map(seatOut) });
});

/** Adds seats prefix+from … prefix+to in one go (e.g. 1–40, or A-1 – A-20). Existing numbers are skipped. */
export const POST = route(async (req) => {
  await requireOwner(req);
  const { prefix, from, to, zone, girlsOnly } = await readJson(req, seatBulkInput);
  const { seats, settings } = await cols();
  const s = await settings.findOne({ _id: 'library' }, { projection: { zones: 1 } });
  if (s && !s.zones.includes(zone)) throw new HttpError(400, 'unknown_zone');

  const numbers = Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${from + i}`);
  const existing = new Set((await seats.find({ number: { $in: numbers } }, { projection: { number: 1 } }).toArray()).map((x) => x.number));
  const last = await seats.find().sort({ sort: -1 }).limit(1).next();
  let sort = (last?.sort ?? 0) + 1;
  const now = new Date();
  const docs = numbers
    .filter((n) => !existing.has(n))
    .map((number): SeatDoc => ({ _id: new ObjectId(), number, zone, girlsOnly, active: true, sort: sort++, createdAt: now, updatedAt: now }));
  if (docs.length) await seats.insertMany(docs, { ordered: false });
  return ok({ added: docs.length, skipped: existing.size }, 201);
});
