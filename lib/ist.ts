/**
 * India Standard Time helpers. Dates are stored in UTC; day boundaries (attendance, "due today")
 * use IST, which is always UTC+05:30 (no daylight saving).
 */
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/** 'YYYY-MM-DD' of the IST calendar day that contains this instant. */
export function istDay(at: Date = new Date()): string {
  return new Date(at.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** The UTC instant at which an IST day ('YYYY-MM-DD') starts (00:00 IST). */
export function istDayStart(day: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error(`Bad day: ${day}`);
  return new Date(Date.parse(`${day}T00:00:00.000Z`) - IST_OFFSET_MS);
}

/** Whole IST days from one day key to another (b − a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** Adds whole days to a day key. */
export function addDaysKey(day: string, n: number): string {
  const d = new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000);
  return d.toISOString().slice(0, 10);
}

/** "HH:MM" (24 h) → "6:00 AM" / "सुबह 6:00" style label. */
export function timeLabel(hhmm: string, lang: 'en' | 'hi' = 'en'): string {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!m) return hhmm;
  const h = Number(m[1]);
  const min = m[2];
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (lang === 'hi') {
    const part = h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात';
    return `${part} ${h12}:${min}`;
  }
  return `${h12}:${min} ${h < 12 ? 'AM' : 'PM'}`;
}
