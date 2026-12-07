import { cols } from '@/lib/server/db';
import { ok, route } from '@/lib/server/http';
import { requireOwner } from '@/lib/server/session';

export const runtime = 'nodejs';

/** Numbers for the owner dashboard. */
export const GET = route(async (req) => {
  const owner = await requireOwner(req);
  const { shifts, seats, plans, settings, students, admissions } = await cols();
  const [shiftCount, seatCount, planCount, s, activeStudents, pendingRequests] = await Promise.all([
    shifts.countDocuments(),
    seats.countDocuments({ active: true }),
    plans.countDocuments({ active: true }),
    settings.findOne({ _id: 'library' }),
    students.countDocuments({ status: 'active' }),
    admissions.countDocuments({ status: 'pending' }),
  ]);
  const profileDone = !!(s?.library.whatsapp || s?.library.phone) && !!s?.library.address;
  const upiDone = !!s?.library.upiId;
  return ok({
    libraryName: s?.library.name ?? '',
    ownerPhone: owner.phone,
    counts: { shifts: shiftCount, seats: seatCount, plans: planCount, activeStudents, pendingRequests },
    setup: { profile: profileDone, upi: upiDone, shifts: shiftCount > 0, seats: seatCount > 0, plans: planCount > 0 },
  });
});
