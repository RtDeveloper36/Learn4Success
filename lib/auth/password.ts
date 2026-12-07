import { z } from 'zod';

/** Rules for a password a person chooses (the 6-digit temporary passwords are made by the app). */
export function passwordProblem(pw: string, phone?: string): 'too_short' | 'too_long' | 'too_simple' | null {
  if (pw.length < 6) return 'too_short';
  if (pw.length > 72) return 'too_long'; // bcrypt reads at most 72 bytes
  const digits = pw.replace(/\D/g, '');
  const simple = ['123456', '1234567', '12345678', '123456789', '654321', 'password', 'qwerty', 'abcdef', 'abc123', '111111', '000000'];
  if (/^(.)\1+$/.test(pw) || simple.includes(pw.toLowerCase()) || (phone && (digits === phone || pw === phone))) return 'too_simple';
  return null;
}

export const newPasswordSchema = z.string().superRefine((pw, ctx) => {
  const p = passwordProblem(pw);
  if (p) ctx.addIssue({ code: 'custom', message: p });
});

/** 6-digit temporary password for a new or reset student account. */
export function tempPassword(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 900000;
  return String(100000 + n);
}
