/** Must-memorise facts: squares 1–50, cubes 1–20, tables 1–30, roots, fraction → percentage. Generated in code. */
import type { FactStat } from './types';
import { type Rng, pick, randInt } from './rng';

export type SetId = 'sq' | 'cb' | 'tb' | 'rt' | 'pc';

export interface Fact {
  key: string;
  set: SetId;
  /** question text, e.g. "17²" */
  q: string;
  a: number;
}

export const SETS: { id: SetId; en: string; hi: string; sub: [string, string] }[] = [
  { id: 'sq', en: 'Squares', hi: 'वर्ग', sub: ['1 to 50', '1 से 50'] },
  { id: 'cb', en: 'Cubes', hi: 'घन', sub: ['1 to 20', '1 से 20'] },
  { id: 'tb', en: 'Tables', hi: 'पहाड़े', sub: ['1 to 30', '1 से 30'] },
  { id: 'rt', en: 'Roots', hi: 'वर्गमूल और घनमूल', sub: ['√ and ∛', '√ और ∛'] },
  { id: 'pc', en: 'Fraction → %', hi: 'भिन्न → %', sub: ['1/2 to 1/20', '1/2 से 1/20'] },
];

export const pct = (n: number) => Math.round(10000 / n) / 100;

export function factsOf(set: SetId, lo = 1, hi = 999): Fact[] {
  const out: Fact[] = [];
  if (set === 'sq') for (let n = Math.max(1, lo); n <= Math.min(50, hi); n++) out.push({ key: `sq:${n}`, set, q: `${n}²`, a: n * n });
  if (set === 'cb') for (let n = Math.max(1, lo); n <= Math.min(20, hi); n++) out.push({ key: `cb:${n}`, set, q: `${n}³`, a: n ** 3 });
  if (set === 'tb')
    for (let a = Math.max(1, lo); a <= Math.min(30, hi); a++) for (let b = 1; b <= 10; b++) out.push({ key: `tb:${a}x${b}`, set, q: `${a} × ${b}`, a: a * b });
  if (set === 'rt') {
    for (let n = 2; n <= 50; n++) out.push({ key: `rt:s${n}`, set, q: `√${n * n}`, a: n });
    for (let n = 2; n <= 20; n++) out.push({ key: `rt:c${n}`, set, q: `∛${n ** 3}`, a: n });
  }
  if (set === 'pc') for (let n = 2; n <= 20; n++) out.push({ key: `pc:${n}`, set, q: `1/${n} = ? %`, a: pct(n) });
  return out;
}

/** 0 = new, 1 = weak, 2 = slow / learning, 3 = mastered */
export function masteryOf(s: FactStat | undefined): 0 | 1 | 2 | 3 {
  if (!s || s.c + s.w === 0) return 0;
  const acc = s.c / (s.c + s.w);
  if (acc < 0.6) return 1;
  if (s.c < 3 || s.ms > 6000) return 2;
  return 3;
}

/** Pick the next fact: weak, slow and never-seen facts come more often. */
export function nextFact(rng: Rng, pool: Fact[], stats: Record<string, FactStat>, avoid?: string): Fact {
  const weights = pool.map((f) => {
    if (f.key === avoid) return 0.01;
    const m = masteryOf(stats[f.key]);
    return m === 1 ? 5 : m === 0 ? 2.5 : m === 2 ? 2 : 1;
  });
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export const sameAnswer = (given: number, a: number) => Math.abs(given - a) < 0.011;

/** Three believable wrong answers near the right one. */
export function nearOptions(rng: Rng, f: Fact): number[] {
  const out = new Set<number>([f.a]);
  const step = f.set === 'pc' ? [1.11, 2.5, 0.83, 1.67, 3.33] : f.set === 'rt' ? [1, 2, 3] : f.set === 'tb' ? [1, 2, 10, Number(f.q.split(' ')[0])] : [1, 2, 10, 20, 11];
  let guard = 0;
  while (out.size < 4 && guard++ < 60) {
    const d = pick(rng, step) * (rng() < 0.5 ? -1 : 1);
    const v = Math.round((f.a + d) * 100) / 100;
    if (v > 0) out.add(v);
  }
  while (out.size < 4) out.add(f.a + randInt(rng, 3, 30));
  return [...out];
}

export function tipFor(f: Fact, hi: boolean): string {
  const n = Number(f.key.split(':')[1]?.replace(/[sc]/, '').split('x')[0]);
  if (f.set === 'sq') {
    if (n % 10 === 5) {
      const t = Math.floor(n / 10);
      return hi ? `5 पर खत्म: ${t} × ${t + 1} = ${t * (t + 1)}, फिर 25 लगाएँ → ${n * n}` : `Ends in 5: ${t} × ${t + 1} = ${t * (t + 1)}, then write 25 → ${n * n}`;
    }
    if (n > 40 && n <= 50) {
      const d = 50 - n;
      return hi ? `50 के पास: 2500 − ${d} × 100 + ${d}² = ${n * n}` : `Near 50: 2500 − ${d} × 100 + ${d}² = ${n * n}`;
    }
    return hi ? `पिछले वर्ग से: (${n - 1})² + ${n - 1} + ${n} = ${n * n}` : `From the previous square: (${n - 1})² + ${n - 1} + ${n} = ${n * n}`;
  }
  if (f.set === 'cb') return hi ? `${n}³ = ${n}² × ${n} = ${n * n} × ${n} = ${n ** 3}` : `${n}³ = ${n}² × ${n} = ${n * n} × ${n} = ${n ** 3}`;
  if (f.set === 'pc') return hi ? `1/${n} = ${pct(n)}%. इसके गुणज भी याद रखें: 2/${n} = ${Math.round(pct(n) * 200) / 100}%` : `1/${n} = ${pct(n)}%. Know its multiples too: 2/${n} = ${Math.round(pct(n) * 200) / 100}%`;
  return '';
}
