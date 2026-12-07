/** Money is stored as whole paise (integers) and shown as ₹ with Indian digit grouping. */

/** "1,250.50" or 1250.5 → 125050. Returns null for anything that is not a valid non-negative amount. */
export function rupeesToPaise(input: string | number): number | null {
  const s = typeof input === 'number' ? String(input) : input.replace(/[,\s₹]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [r, p = ''] = s.split('.');
  const paise = Number(r) * 100 + Number((p + '00').slice(0, 2));
  return Number.isSafeInteger(paise) ? paise : null;
}

/** 125050 → "₹1,250.50"; whole rupees drop the decimals: 120000 → "₹1,200". */
export function formatINR(paise: number): string {
  const whole = paise % 100 === 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(paise / 100);
}

/** 125050 → "1250.50", 120000 → "1200" (for form inputs). */
export function paiseToInput(paise: number): string {
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}
