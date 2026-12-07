import { describe, expect, it } from 'vitest';
import { EXAMS, buildExamMock, buildWeeklyTest, subjectShare } from '../lib/hub/exams';
import { LESSONS, buildLessonDrill } from '../lib/hub/lessons';
import { finishQuiz, makeSession, sectionResults, setWhy, settleAnswer, topicResults } from '../lib/hub/quiz';
import { makeRng } from '../lib/hub/rng';
import { blankProfile, repairProfile, streakInfo } from '../lib/hub/store';
import { addDays, weekKey } from '../lib/hub/dates';
import { WORD_TOPICS, buildWordQuiz } from '../lib/hub/wordq';

const num = (s: string) => Number(s.replace(/[^0-9.\-]/g, ''));

describe('word problems', () => {
  it('every topic: the marked option is the computed answer, options differ, both languages present', () => {
    for (const t of WORD_TOPICS) {
      const rng = makeRng(42 + t.id.length);
      for (let i = 0; i < 60; i++) {
        const q = t.make(rng);
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts).size).toBe(4);
        expect(num(q.opts[q.ans])).toBeCloseTo(q.val, 2);
        expect(q.val).toBeGreaterThan(0);
        expect(q.hi.length).toBeGreaterThan(5);
        expect(q.exEn).toContain(q.opts[q.ans].split(' ')[0]);
      }
    }
  });
  it('hand-worked checks of the formulas used', () => {
    // each generator states its numbers in the question; recompute a few from the text
    const rng = makeRng(7);
    for (let i = 0; i < 200; i++) {
      const w = WORD_TOPICS.find((t) => t.id === 'work')!.make(rng);
      const m = w.en.match(/in (\d+) days and B in (\d+) days/);
      if (m) expect(w.val).toBeCloseTo((+m[1] * +m[2]) / (+m[1] + +m[2]), 6);
      const s = WORD_TOPICS.find((t) => t.id === 'si')!.make(rng);
      const sm = s.en.match(/on ₹(\d+) at (\d+)% per year for (\d+) years/);
      if (sm) expect(s.val).toBeCloseTo((+sm[1] * +sm[2] * +sm[3]) / 100, 6);
      const c = WORD_TOPICS.find((t) => t.id === 'ci')!.make(rng);
      const cm = c.en.match(/compound interest on ₹(\d+) at (\d+)% per year for 2 years, compounded/);
      if (cm) expect(c.val).toBeCloseTo(+cm[1] * (1 + +cm[2] / 100) ** 2 - +cm[1], 6);
      const tr = WORD_TOPICS.find((t) => t.id === 'train')!.make(rng);
      const tm = tr.en.match(/train (\d+) m long runs at (\d+) km\/h.*platform (\d+) m/);
      if (tm) expect(tr.val).toBeCloseTo((+tm[1] + +tm[3]) / ((+tm[2] * 5) / 18), 6);
      const a = WORD_TOPICS.find((t) => t.id === 'age')!.make(rng);
      const am = a.en.match(/is (\d+) times.*After (\d+) years.*will be (\d+) years/);
      expect((+am![1] + 1) * a.val + 2 * +am![2]).toBe(+am![3]);
      const l = WORD_TOPICS.find((t) => t.id === 'lcm')!.make(rng);
      const lm = l.en.match(/LCM of (\d+) and (\d+)/);
      if (lm) {
        const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
        expect(l.val).toBe((+lm[1] * +lm[2]) / g(+lm[1], +lm[2]));
      }
    }
  });
  it('builds a mixed quiz with topic ids', () => {
    const qs = buildWordQuiz(20, 5);
    expect(qs).toHaveLength(20);
    expect(qs.every((q) => q.ch.startsWith('w:'))).toBe(true);
  });
});

describe('mental-maths lessons', () => {
  it('drills have correct answers', () => {
    for (const l of LESSONS) {
      const qs = buildLessonDrill(l.id, 5, 11);
      expect(qs).toHaveLength(5);
      for (const q of qs) expect(new Set(q.opts).size).toBe(4);
    }
    const rng = makeRng(3);
    for (let i = 0; i < 50; i++) {
      const a = LESSONS.find((l) => l.id === 'x11')!.make(rng);
      expect(a.val).toBe(Number(a.en.split(' ')[0]) * 11);
      const b = LESSONS.find((l) => l.id === 'near50')!.make(rng);
      expect(b.val).toBe(Number(b.en.split('²')[0]) ** 2);
    }
  });
});

describe('analysis, error notebook, streak, weekly test', () => {
  it('section results add up to the whole test', () => {
    const exam = EXAMS.find((e) => e.id === 'ssc')!;
    const s = buildExamMock(exam, 0.25, 9)!;
    expect(s.secs!.reduce((a, x) => a + x.n, 0)).toBe(s.qs.length);
    s.qs.forEach((q, i) => {
      s.picks[i] = i % 3 === 0 ? q.ans : i % 3 === 1 ? (q.ans + 1) % 4 : null;
      s.qms![i] = 1000;
    });
    const secs = sectionResults(s);
    expect(secs.reduce((a, x) => a + x.right + x.wrong + x.skipped, 0)).toBe(s.qs.length);
    expect(secs.reduce((a, x) => a + x.ms, 0)).toBe(s.qs.length * 1000);
    const first = secs[0];
    expect(first.marks).toBeCloseTo(first.right * exam.marks - first.wrong * exam.neg, 2);
    expect(topicResults(s).topics.length).toBeGreaterThan(1);
    const p = blankProfile('A');
    p.quiz = s;
    finishQuiz(p);
    expect(p.mocks).toHaveLength(1);
    expect(p.mocks[0].secs).toHaveLength(secs.length);
  });
  it('a mistake leaves the notebook only after two correct answers on different days', () => {
    const p = blankProfile('A');
    const q = makeSession('mixed', { chapters: 'all', n: 3 })!.qs[0];
    settleAnswer(p, q, (q.ans + 1) % 4, 'mixed');
    expect(p.mistakes).toHaveLength(1);
    setWhy(p, q, 'calc');
    expect(p.mistakes[0].why).toBe('calc');
    settleAnswer(p, q, q.ans, 'mistakes');
    settleAnswer(p, q, q.ans, 'mistakes');
    expect(p.mistakes).toHaveLength(1);
    p.mistakes[0].okDay = '2000-01-01';
    settleAnswer(p, q, q.ans, 'mistakes');
    expect(p.mistakes).toHaveLength(0);
    expect(repairProfile(JSON.parse(JSON.stringify(p)))!.mocks).toEqual([]);
  });
  it('streak: needs the daily minimum, forgives one missed day a week, never two in a row', () => {
    const today = '2026-11-12'; // a Thursday
    const p = blankProfile('A');
    const set = (off: number, q: number) => { p.days[addDays(today, off)] = { q, c: q, min: 0 }; };
    set(0, 10); set(-1, 12); set(-2, 3); set(-3, 10);
    expect(streakInfo(p, today)).toEqual({ n: 3, frozen: [addDays(today, -2)] });
    set(-3, 2);
    expect(streakInfo(p, today).n).toBe(2);
    const p2 = blankProfile('B');
    p2.days[addDays(today, -1)] = { q: 0, c: 0, min: 15 };
    expect(streakInfo(p2, today).n).toBe(1);
    expect(weekKey(today)).toBe('2026-11-09');
  });
  it('weekly test is the same paper for everyone in a week, and differs next week', () => {
    const exam = EXAMS.find((e) => e.id === 'rrb-ntpc')!;
    const a = buildWeeklyTest(exam, '2026-11-09')!;
    const b = buildWeeklyTest(exam, '2026-11-09')!;
    const c = buildWeeklyTest(exam, '2026-11-16')!;
    expect(a.qs.map((q) => q.en)).toEqual(b.qs.map((q) => q.en));
    expect(a.qs.map((q) => q.en)).not.toEqual(c.qs.map((q) => q.en));
    expect(subjectShare(exam).reduce((s, x) => s + x.pct, 0)).toBeGreaterThan(97);
  });
});

import { readFileSync, existsSync } from 'node:fs';
import { TEST_PACKS } from '../content/tests-data';
import { NOTES } from '../content/notes-data';
import { buildPackSession, toQuestion, type PackData } from '../lib/hub/tests';
import { isRight, scoreOf } from '../lib/hub/quiz';

describe('test series', () => {
  const load = (id: string) => JSON.parse(readFileSync(`public/tests/${id}.json`, 'utf8')) as PackData;
  it('every pack loads, every question has an answer or is dropped, sections match', () => {
    for (const pk of TEST_PACKS) {
      const d = load(pk.id);
      expect(d.qs.length).toBe(pk.n);
      pk.sections.forEach((s, i) => expect(d.qs.filter((q) => q.s === i).length).toBe(s.n));
      for (const q of d.qs) {
        expect(q.o.length).toBeGreaterThanOrEqual(4);
        if (!q.drop) expect(q.a >= 0 && q.a < q.o.length).toBe(true);
        if (q.oh) expect(q.oh.length).toBe(q.o.length);
        for (const pic of [q.img, q.imgHi, ...(q.oimg ?? []), ...(q.oimgHi ?? [])]) if (pic) expect(existsSync(`public${pic[0]}`)).toBe(true);
      }
    }
  });
  it('dropped questions count as right for everyone, in score and sections', () => {
    const pk = TEST_PACKS.find((p) => p.id === 'je25-reason')!;
    const d = load(pk.id);
    const s = buildPackSession(pk, d, { k: 'full' }, false, 1)!;
    const drops = s.qs.filter((q) => q.drop).length;
    expect(drops).toBe(17);
    expect(scoreOf(s).right).toBe(drops); // nothing answered yet
    expect(scoreOf(s).marks).toBe(drops * pk.marks);
    expect(s.secs!.reduce((a, x) => a + x.n, 0)).toBe(s.qs.length);
    expect(s.limit).toBe(400 * 36);
    const q = toQuestion(pk, d.qs[0], 0);
    expect(isRight(q, q.ans)).toBe(true);
    expect(q.imgHi?.[0]).toMatch(/^\/tests\/img\//);
  });
  it('random and section tests', () => {
    const pk = TEST_PACKS.find((p) => p.id === 'cgl26-gs')!;
    const d = load(pk.id);
    const r = buildPackSession(pk, d, { k: 'random', n: 25 }, false, 7)!;
    expect(r.qs).toHaveLength(25);
    expect(new Set(r.qs.map((q) => q.en + q.opts.join('|'))).size).toBe(25);
    const sec = buildPackSession(pk, d, { k: 'section', sec: 2 }, true, 7)!;
    expect(sec.qs).toHaveLength(pk.sections[2].n);
    expect(sec.instant).toBe(true);
    expect(sec.limit).toBe(0);
  });
});

describe('notes', () => {
  it('every page piece and PDF exists', () => {
    expect(NOTES).toHaveLength(11);
    for (const n of NOTES) {
      expect(existsSync(`public/notes/pdf/${n.pdf}`)).toBe(true);
      n.pages.forEach((pg, i) => pg.p.forEach((_, k) => expect(existsSync(`public/notes/${n.id}/${i + 1}-${k + 1}.webp`)).toBe(true)));
    }
  });
});
