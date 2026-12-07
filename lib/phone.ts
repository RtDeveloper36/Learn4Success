/** Indian mobile numbers: stored as 10 digits starting with 6, 7, 8 or 9. */
export const MOBILE_RE = /^[6-9]\d{9}$/;

/**
 * Turns what a person typed ("+91 98765 43210", "098765-43210", "9876543210") into 10 digits,
 * or null when it is not an Indian mobile number.
 */
export function normalizeMobile(input: string): string | null {
  let d = (input ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return MOBILE_RE.test(d) ? d : null;
}

/** 98765 43210 */
export function formatMobile(d: string): string {
  return MOBILE_RE.test(d) ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
}
