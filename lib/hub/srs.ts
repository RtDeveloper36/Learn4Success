/** Spaced revision with 5 boxes: a card comes back after 1, 3, 7, 15 and 30 days. */
import type { FState, Profile } from './types';
import { addDays, dayKey } from './dates';

export const BOX_DAYS = [1, 3, 7, 15, 30];

export function reviewCard(fs: FState | undefined, knew: boolean, today = dayKey()): FState {
  const box = knew ? Math.min(5, (fs?.box ?? 0) + 1) : 1;
  return { ...fs, box, due: addDays(today, BOX_DAYS[box - 1]), st: knew && box >= 3 ? 'know' : (fs?.st ?? 'learn') };
}

export function dueIds(p: Profile, today = dayKey()): string[] {
  return Object.entries(p.f)
    .filter(([, s]) => s.due && s.due <= today)
    .map(([id]) => id);
}
