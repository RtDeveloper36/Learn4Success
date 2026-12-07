import type { PlanDoc, SeatDoc, SettingsDoc, ShiftDoc } from './models';

/** JSON shapes sent to the owner app (ids as strings, no internal fields). */
export const shiftOut = (s: ShiftDoc) => ({ id: String(s._id), name: s.name, start: s.start, end: s.end, allDay: s.allDay, color: s.color, sort: s.sort });
export const seatOut = (s: SeatDoc) => ({ id: String(s._id), number: s.number, zone: s.zone, girlsOnly: s.girlsOnly, active: s.active, sort: s.sort });
export const planOut = (p: PlanDoc) => ({
  id: String(p._id),
  name: p.name,
  shiftId: p.shiftId ? String(p.shiftId) : null,
  months: p.months,
  pricePaise: p.pricePaise,
  admissionFeePaise: p.admissionFeePaise,
  active: p.active,
  sort: p.sort,
});
export const settingsOut = (s: Omit<SettingsDoc, 'updatedAt'>) => ({
  library: s.library,
  admissionFeePaise: s.admissionFeePaise,
  rulesText: s.rulesText,
  defaultLang: s.defaultLang,
  zones: s.zones,
});

export type ShiftOut = ReturnType<typeof shiftOut>;
export type SeatOut = ReturnType<typeof seatOut>;
export type PlanOut = ReturnType<typeof planOut>;
export type SettingsOut = ReturnType<typeof settingsOut>;
