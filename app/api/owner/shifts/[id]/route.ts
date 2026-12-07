import { cols } from '@/lib/server/db';
import { HttpError, oid, ok, readJson, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';
import { shiftOut } from '@/lib/server/serialize';
import { shiftInput } from '@/lib/schemas';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  await requireOwner(req);
  const _id = oid((await params).id);
  const input = await readJson(req, shiftInput);
  const { shifts } = await cols();
  const saved = await shifts.findOneAndUpdate({ _id }, { $set: { ...input, updatedAt: new Date() } }, { returnDocument: 'after' });
  if (!saved) throw new HttpError(404, 'not_found');
  return ok({ shift: shiftOut(saved) });
});

/** A shift used by a fee plan or a student cannot be deleted. */
export const DELETE = route<Ctx>(async (req, { params }) => {
  await requireOwner(req);
  const _id = oid((await params).id);
  const { shifts, plans, students } = await cols();
  const [planUses, studentUses] = await Promise.all([plans.countDocuments({ shiftId: _id }), students.countDocuments({ shiftId: _id })]);
  if (planUses || studentUses) throw new HttpError(409, 'in_use', { plans: planUses, students: studentUses });
  const { deletedCount } = await shifts.deleteOne({ _id });
  if (!deletedCount) throw new HttpError(404, 'not_found');
  return ok();
});
