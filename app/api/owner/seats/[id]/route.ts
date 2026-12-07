import { cols } from '@/lib/server/db';
import { HttpError, oid, ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { seatOut } from '@/lib/server/serialize';
import { seatPatch } from '@/lib/schemas';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await requireOwner(req);
  const _id = oid((await params).id);
  const input = await readJson(req, seatPatch);
  const { seats, settings } = await cols();
  if (input.zone) {
    const s = await settings.findOne({ _id: 'library' }, { projection: { zones: 1 } });
    if (s && !s.zones.includes(input.zone)) throw new HttpError(400, 'unknown_zone');
  }
  try {
    const saved = await seats.findOneAndUpdate({ _id }, { $set: { ...input, updatedAt: new Date() } }, { returnDocument: 'after' });
    if (!saved) throw new HttpError(404, 'not_found');
    return ok({ seat: seatOut(saved) });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) throw new HttpError(409, 'seat_number_taken');
    throw e;
  }
});

/** A seat with a student on it cannot be deleted (mark it out of use instead). */
export const DELETE = route<Ctx>(async (req, { params }) => {
  await requireOwner(req);
  const _id = oid((await params).id);
  const { seats, students } = await cols();
  const uses = await students.countDocuments({ seatId: _id });
  if (uses) throw new HttpError(409, 'in_use', { students: uses });
  const { deletedCount } = await seats.deleteOne({ _id });
  if (!deletedCount) throw new HttpError(404, 'not_found');
  return ok();
});
