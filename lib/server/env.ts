import { z } from 'zod';
import { normalizeMobile } from '@/lib/phone';

const schema = z.object({
  MONGODB_URI: z.string().min(1),
  MONGODB_DB: z.string().min(1).default('l4s'),
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 characters'),
  OWNER_PHONE: z.string().transform((v, ctx) => {
    const d = normalizeMobile(v);
    if (!d) ctx.addIssue({ code: 'custom', message: 'OWNER_PHONE must be a 10-digit Indian mobile number' });
    return d ?? '';
  }),
  OWNER_INITIAL_PASSWORD: z.string().min(8, 'OWNER_INITIAL_PASSWORD must be at least 8 characters'),
});

export type Env = z.infer<typeof schema>;
let cached: Env | null = null;

/** Server environment, checked once. Throws a clear message naming what is missing (never the values). */
export function env(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Server is not configured. Set these environment variables (see .env.example): ${problems}`);
  }
  cached = parsed.data;
  return cached;
}
