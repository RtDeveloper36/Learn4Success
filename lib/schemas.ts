/** Request shapes for the owner setup APIs, shared by the server (validation) and the forms. */
import { z } from 'zod';
import { normalizeMobile } from './phone';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const trimmed = (max: number) => z.string().trim().max(max);

/** empty string, or a valid Indian mobile (stored as 10 digits) */
const optionalMobile = z
  .string()
  .trim()
  .max(20)
  .transform((v, ctx) => {
    if (!v) return '';
    const d = normalizeMobile(v);
    if (!d) ctx.addIssue({ code: 'custom', message: 'invalid_phone' });
    return d ?? '';
  });

export const settingsInput = z.object({
  library: z.object({
    name: trimmed(80).min(1),
    address: trimmed(300),
    phone: optionalMobile,
    whatsapp: optionalMobile,
    upiId: z
      .string()
      .trim()
      .max(80)
      .refine((v) => v === '' || /^[\w.-]{2,}@[a-zA-Z][\w.-]*$/.test(v), 'invalid_upi'),
    upiPayee: trimmed(60),
  }),
  admissionFeePaise: z.number().int().min(0).max(10_000_000),
  rulesText: trimmed(4000),
  defaultLang: z.enum(['en', 'hi']),
  zones: z.array(trimmed(30).min(1)).min(1).max(12),
});
export type SettingsInput = z.infer<typeof settingsInput>;

export const shiftInput = z
  .object({
    name: trimmed(40).min(1),
    start: z.string().regex(HHMM),
    end: z.string().regex(HHMM),
    allDay: z.boolean(),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    sort: z.number().int().min(0).max(1000).optional(),
  })
  .refine((s) => s.allDay || s.start !== s.end, { message: 'same_start_end', path: ['end'] });
export type ShiftInput = z.infer<typeof shiftInput>;

export const seatBulkInput = z
  .object({
    prefix: z.string().trim().max(6).regex(/^[A-Za-z0-9-]*$/),
    from: z.number().int().min(1).max(999),
    to: z.number().int().min(1).max(999),
    zone: trimmed(30).min(1),
    girlsOnly: z.boolean(),
  })
  .refine((s) => s.to >= s.from && s.to - s.from < 300, { message: 'bad_range', path: ['to'] });
export type SeatBulkInput = z.infer<typeof seatBulkInput>;

export const seatPatch = z.object({
  number: z.string().trim().min(1).max(12).regex(/^[A-Za-z0-9-]+$/).optional(),
  zone: trimmed(30).min(1).optional(),
  girlsOnly: z.boolean().optional(),
  active: z.boolean().optional(),
});

export const planInput = z.object({
  name: trimmed(60).min(1),
  shiftId: z.string().regex(/^[a-f0-9]{24}$/).nullable(),
  months: z.union([z.literal(1), z.literal(3), z.literal(6), z.literal(12)]),
  pricePaise: z.number().int().min(0).max(10_000_000),
  admissionFeePaise: z.number().int().min(0).max(10_000_000),
  active: z.boolean(),
});
export type PlanInput = z.infer<typeof planInput>;
