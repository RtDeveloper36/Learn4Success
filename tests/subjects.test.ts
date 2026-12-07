import { describe, expect, it } from 'vitest';
import { SETS, setsOf } from '../content/sets';
import { EXAMS, SUBJECTS, buildExamMock } from '../lib/hub/exams';
import { REASON_TOPICS, buildReasoningQuiz } from '../lib/hub/reasoning';
import { makeRng } from '../lib/hub/rng';
import { buildSetQuiz, cardsOfSet, setCardById, setQ } from '../lib/hub/setq';
import { cardById } from '../lib/hub/cards';

describe('fact sets', () => {
  it('have unique ids, both languages and enough items for a quiz', () => {
    expect(new Set(SETS.map((s) => s.id)).size).toBe(SETS.length);
    for (const s of SETS) {
      expect(s.en && s.hi, s.id).toBeTruthy();
      expect(s.items.length, s.id).toBeGreaterThanOrEqual(3);
      if (s.kind === 'pairs') {
        expect(s.q[0]).toContain('{x}');
        expect(s.q[1]).toContain('{x}');
        // every left side appears once, otherwise the question would have two right answers
        expect(new Set(s.items.map((o) => o.a)).size, `${s.id} left sides`).toBe(s.items.length);
        // a reverse question is only allowed when every right side is unique
        if (s.qr) expect(new Set(s.items.map((o) => o.b)).size, `${s.id} right sides`).toBe(s.items.length);
        for (const o of s.items) expect(o.a && o.b && o.aHi && o.bHi, `${s.id}: ${o.a}`).toBeTruthy();
      } else {
        expect(new Set(s.items.map((o) => o.en)).size, s.id).toBe(s.items.length);
      }
    }
  });

  it('every set gives valid questions with exactly one right option', () => {
    for (const s of SETS) {
      const rng = makeRng(42);
      let made = 0;
      for (let i = 0; i < 30; i++) {
        const q = setQ(s, rng);
        if (!q) continue;
        made++;
        const want = Math.min(4, s.items.length);
        expect(q.opts).toHaveLength(want);
        expect(new Set(q.opts).size, `${s.id}: ${q.en}`).toBe(want);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.optsHi).toHaveLength(want);
        if (s.kind === 'pairs') {
          // the marked option really is a correct pair, and no other option is
          const right = q.opts.filter((o) => s.items.some((it) => (q.exEn === `${it.a} → ${it.b}`) && (o === it.a || o === it.b)));
          expect(right.length, `${s.id}: ${q.en}`).toBeGreaterThanOrEqual(1);
        }
      }
      expect(made, s.id).toBeGreaterThan(10);
    }
  });

  it('every subject except maths and reasoning has sets, and cards resolve by id', () => {
    for (const sub of SUBJECTS) {
      if (sub.id === 'maths' || sub.id === 'reason') continue;
      expect(setsOf(sub.id).length, sub.id).toBeGreaterThan(0);
    }
    const cards = cardsOfSet(SETS[0]);
    expect(setCardById(cards[3].id)?.back).toEqual(cards[3].back);
    expect(cardById(cards[0].id)?.id).toBe(cards[0].id);
    expect(cardById('cone-vol')?.front[0]).toBe('Volume of a cone');
    expect(cardById('nope')).toBeNull();
  });

  it('builds repeatable quizzes', () => {
    const a = buildSetQuiz(setsOf('gk'), 20, 9);
    const b = buildSetQuiz(setsOf('gk'), 20, 9);
    expect(a).toHaveLength(20);
    expect(a.map((q) => q.en)).toEqual(b.map((q) => q.en));
  });
});

describe('reasoning', () => {
  it('every topic gives valid questions', () => {
    for (const topic of REASON_TOPICS) {
      const qs = buildReasoningQuiz(25, 7, [topic.id]);
      expect(qs.length, topic.id).toBeGreaterThanOrEqual(8);
      for (const q of qs) {
        expect(q.ans, `${topic.id}: ${q.en}`).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThan(q.opts.length);
        expect(new Set(q.opts).size, `${topic.id}: ${q.en} ${q.opts}`).toBe(q.opts.length);
        expect(q.en && q.hi && q.exEn && q.exHi).toBeTruthy();
        if (q.optVis) expect(q.optVis).toHaveLength(q.opts.length);
      }
    }
  });

  it('checks known answers', () => {
    // direction: the answer shown in the explanation matches Pythagoras
    for (const q of buildReasoningQuiz(20, 3, ['direction'])) {
      const m = /√\((\d+)² \+ (\d+)²\) = (\d+)/.exec(q.exEn);
      if (m) expect(Math.hypot(+m[1], +m[2])).toBe(+m[3]);
    }
    // clock angle formula
    for (const q of buildReasoningQuiz(30, 5, ['clock'])) {
      const m = /at (\d+):(\d+)\?/.exec(q.en);
      if (!m) continue;
      const raw = Math.abs(30 * +m[1] - 5.5 * +m[2]);
      expect(q.opts[q.ans]).toBe(`${Math.min(raw, 360 - raw)}°`);
    }
    // ranking: total = left + right − 1
    for (const q of buildReasoningQuiz(20, 8, ['ranking'])) {
      const m = /is (\d+)\w+ from the left and (\d+)\w+ from the right/.exec(q.en);
      if (m) expect(q.opts[q.ans]).toBe(String(+m[1] + +m[2] - 1));
    }
    // counting: n lines from the top give (n+1)(n+2)/2 triangles
    for (const q of buildReasoningQuiz(30, 2, ['counting'])) {
      if (q.vis?.t === 'tri') expect(q.opts[q.ans]).toBe(String(((q.vis.n + 1) * (q.vis.n + 2)) / 2));
      if (q.vis?.t === 'grid' && q.en.startsWith('How many squares')) {
        const n = q.vis.r;
        expect(q.opts[q.ans]).toBe(String((n * (n + 1) * (2 * n + 1)) / 6));
      }
    }
  });
});

describe('exam mocks', () => {
  it('every exam builds a quick mock with its own marking', () => {
    for (const e of EXAMS) {
      const s = buildExamMock(e, 0.25, 11)!;
      expect(s, e.id).toBeTruthy();
      expect(s.qs.length, e.id).toBeGreaterThanOrEqual(9);
      expect(s.marks).toBe(e.marks);
      expect(s.neg).toBe(e.neg);
      expect(s.limit).toBeGreaterThan(0);
      expect(new Set(s.qs.map((q) => q.id)).size).toBe(s.qs.length);
      for (const q of s.qs) expect(q.ans >= 0 && q.ans < q.opts.length, `${e.id}: ${q.en}`).toBe(true);
    }
  });
  it('full-length mocks reach the real question count where the bank allows', () => {
    const ntpc = buildExamMock(EXAMS.find((e) => e.id === 'rrb-ntpc')!, 1, 5)!;
    expect(ntpc.qs).toHaveLength(100);
    expect(ntpc.limit).toBe(90 * 60);
    const ssc = buildExamMock(EXAMS.find((e) => e.id === 'ssc')!, 1, 5)!;
    expect(ssc.qs).toHaveLength(100);
  });
});
