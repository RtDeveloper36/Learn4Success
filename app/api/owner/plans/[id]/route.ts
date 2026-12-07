import { ObjectId } from 'mongodb';
import { cols } from '@/lib/server/db';
import { HttpError, oid, ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { planOut } from '@/lib/server/serialize';
import { planInput } from '@/lib/schemas';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await requireOwner(req);
  const _id = oid((await params).id);
  const input = await readJson(req, planInput);
  const { plans, shifts } = await cols();
  const shiftId = input.shiftId ? new ObjectId(input.shiftId) : null;
  if (shiftId && !(await shifts.countDocuments({ _id: shiftId }))) throw new HttpError(400, 'unknown_shift');
  const saved = await plans.findOneAndUpdate({ _id }, { $set: { ...input, shiftId, updatedAt: new Date() } }, { returnDocument: 'after' });
  if (!saved) throw new HttpError(404, 'not_found');
  return ok({ plan: planOut(saved) });
});

/** A plan used by a student cannot be deleted (switch it off instead). */
export const DELETE = route<Ctx>(async (req, { params }) => {
  await requireOwner(req);
  const _id = oid((await params).id);
  const { plans, students } = await cols();
  const uses = await students.countDocuments({ planId: _id });
  if (uses) throw new HttpError(409, 'in_use', { students: uses });
  const { deletedCount } = await plans.deleteOne({ _id });
  if (!deletedCount) throw new HttpError(404, 'not_found');
  return ok();
});
