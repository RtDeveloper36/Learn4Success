import { describe, expect, it } from 'vitest';
import { FORMULAS } from '../content/formulas';
import { factsOf, masteryOf, pct, sameAnswer } from '../lib/hub/facts';
import { buildQuiz, builderPool, exprOf, wrongPieces } from '../lib/hub/questions';
import { joinParts, sameExpr } from '../lib/hub/expr';
import { makeRng } from '../lib/hub/rng';
import { reviewCard } from '../lib/hub/srs';
import { blankProfile, repairProfile, streakOf } from '../lib/hub/store';
import { addDays, dayKey } from '../lib/hub/dates';

describe('facts', () => {
  it('squares to 50, cubes to 20, tables to 30', () => {
    const sq = factsOf('sq');
    expect(sq).toHaveLength(50);
    sq.forEach((f, i) => expect(f.a).toBe((i + 1) * (i + 1)));
    const cb = factsOf('cb');
    expect(cb).toHaveLength(20);
    cb.forEach((f, i) => expect(f.a).toBe((i + 1) ** 3));
    const tb = factsOf('tb');
    expect(tb).toHaveLength(300);
    for (const f of tb) {
      const [a, b] = f.key.slice(3).split('x').map(Number);
      expect(f.a).toBe(a * b);
    }
    expect(factsOf('sq').find((f) => f.key === 'sq:47')!.a).toBe(2209);
    expect(factsOf('cb').find((f) => f.key === 'cb:19')!.a).toBe(6859);
    expect(factsOf('tb').find((f) => f.key === 'tb:29x9')!.a).toBe(261);
  });
  it('fraction to percentage', () => {
    expect(pct(8)).toBe(12.5);
    expect(pct(6)).toBe(16.67);
    expect(pct(7)).toBe(14.29);
    expect(sameAnswer(14.28, pct(7))).toBe(true);
    expect(sameAnswer(15, pct(7))).toBe(false);
  });
  it('mastery levels', () => {
    expect(masteryOf(undefined)).toBe(0);
    expect(masteryOf({ c: 1, w: 3, ms: 2000 })).toBe(1);
    expect(masteryOf({ c: 5, w: 0, ms: 2000 })).toBe(3);
  });
});

describe('quiz generator', () => {
  it('is repeatable for the same seed and has exactly one right option', () => {
    const spec = { chapters: 'all' as const, kinds: ['numeric', 'missing', 'rightwrong', 'name', 'trig', 'fact'] as const, n: 40, seed: 12345 };
    const a = buildQuiz({ ...spec, kinds: [...spec.kinds] });
    const b = buildQuiz({ ...spec, kinds: [...spec.kinds] });
    expect(a).toHaveLength(40);
    expect(a.map((q) => q.en + q.opts.join())).toEqual(b.map((q) => q.en + q.opts.join()));
    for (const q of a) {
      expect(q.ans).toBeGreaterThanOrEqual(0);
      expect(q.ans).toBeLessThan(q.opts.length);
      expect(new Set(q.opts).size).toBe(q.opts.length);
    }
  });
  it('makes questions for every chapter filter that has formulas', () => {
    for (const ch of ['m2d', 'm3d', 'tri', 'circ', 'quad', 'coord', 'trig', 'alg', 'num', 'arith'] as const) {
      const qs = buildQuiz({ chapters: [ch], kinds: ['numeric', 'missing', 'rightwrong', 'name'], n: 8, seed: 7 });
      expect(qs.length, ch).toBe(8);
    }
  });
});

describe('formula builder', () => {
  it('wrong pieces never give a correct formula when swapped in', () => {
    const rng = makeRng(99);
    for (const f of builderPool('all')) {
      const correct = exprOf(f);
      for (const w of wrongPieces(f, rng, 3)) {
        expect(f.parts).not.toContain(w);
        f.parts!.forEach((_, i) => {
          const e = joinParts(f.parts!.map((p, k) => (k === i ? w : p)));
          if (['2', '1/2', 'π', '4', '3'].includes(w)) return; // generic fillers are only checked as extra pieces
          expect(sameExpr(e, correct) && f.parts![i] !== w, `${f.id}: ${e}`).toBe(false);
        });
      }
    }
    expect(builderPool('all').length).toBeGreaterThan(60);
  });
  it('accepts the stored order of every formula', () => {
    for (const f of FORMULAS.filter((x) => x.parts)) expect(sameExpr(exprOf(f), joinParts(f.parts!)), f.id).toBe(true);
  });
});

describe('revision, profiles and streak', () => {
  it('moves cards through the boxes', () => {
    let s = reviewCard(undefined, true, '2026-01-01');
    expect(s).toMatchObject({ box: 1, due: '2026-01-02' });
    s = reviewCard(s, true, '2026-01-02');
    expect(s).toMatchObject({ box: 2, due: '2026-01-05' });
    s = reviewCard(s, false, '2026-01-05');
    expect(s).toMatchObject({ box: 1, due: '2026-01-06' });
  });
  it('repairs damaged saved data instead of crashing', () => {
    expect(repairProfile(null)).toBeNull();
    expect(repairProfile({ id: 'x' })).toBeNull();
    const p = repairProfile({ id: 'x', name: 'Ravi', tasks: 'broken', quiz: { qs: 5 }, settings: { lang: 'hi' } })!;
    expect(p.tasks).toEqual([]);
    expect(p.quiz).toBeNull();
    expect(p.settings.lang).toBe('hi');
    expect(p.settings.theme).toBe('dark');
    expect(p.timer.focusMin).toBe(25);
  });
  it('counts the streak', () => {
    const p = blankProfile('A');
    expect(streakOf(p)).toBe(0);
    const t = dayKey();
    p.days[t] = { q: 10, c: 8, min: 0 };
    p.days[addDays(t, -1)] = { q: 0, c: 0, min: 25 };
    p.days[addDays(t, -3)] = { q: 5, c: 5, min: 0 };
    expect(streakOf(p)).toBe(2);
  });
});
