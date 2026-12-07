/** Starting, answering and finishing quizzes. All functions change a Profile copy inside up(). */
import type { ChapterId } from '@/content/formulas';
import type { MockRec, Profile, Question, QuizSession, SecResult, Why } from './types';
import { buildQuiz, type QKind } from './questions';
import { hashStr, newSeed } from './rng';
import { dayKey, weekKey } from './dates';
import { recordAnswer } from './store';

export type ModeId = 'solver' | 'missing' | 'rightwrong' | 'pick' | 'mixed' | 'daily' | 'mock' | 'mistakes';

export const MODE_TITLES: Record<ModeId, [string, string]> = {
  solver: ['Shape solver', 'आकृति हल करें'],
  missing: ['Fill the missing part', 'छूटा भाग भरें'],
  rightwrong: ['Right or wrong', 'सही या गलत'],
  pick: ['Pick the formula', 'सही सूत्र चुनें'],
  mixed: ['Mixed practice', 'मिश्रित अभ्यास'],
  daily: ['Daily challenge', 'आज की चुनौती'],
  mock: ['Mini mock test', 'मिनी मॉक टेस्ट'],
  mistakes: ['Retry my mistakes', 'मेरी गलतियाँ दोहराएँ'],
};

const KINDS: Record<ModeId, QKind[]> = {
  solver: ['numeric'],
  missing: ['missing'],
  rightwrong: ['rightwrong'],
  pick: ['name', 'name', 'trig'],
  mixed: ['numeric', 'missing', 'rightwrong', 'name', 'trig'],
  daily: ['numeric', 'missing', 'rightwrong', 'name', 'trig', 'fact'],
  mock: ['numeric', 'numeric', 'missing', 'name', 'trig', 'fact'],
  mistakes: [],
};

export function makeSession(mode: ModeId, opts: { chapters: ChapterId[] | 'all'; n: number; neg?: number; mistakes?: Question[] }): QuizSession | null {
  let qs: Question[];
  if (mode === 'mistakes') qs = (opts.mistakes ?? []).slice(0, 15).map((q, i) => ({ ...q, id: `q${i}` }));
  else if (mode === 'daily') qs = buildQuiz({ chapters: 'all', kinds: KINDS.daily, n: 5, seed: hashStr(`daily-${dayKey()}`) });
  else qs = buildQuiz({ chapters: opts.chapters, kinds: KINDS[mode], n: opts.n, seed: newSeed() });
  if (!qs.length) return null;
  const mock = mode === 'mock';
  return {
    mode,
    title: MODE_TITLES[mode],
    qs,
    i: 0,
    picks: qs.map(() => null),
    review: qs.map(() => false),
    elapsed: 0,
    limit: mock ? qs.length * 48 : 0,
    neg: mock ? (opts.neg ?? 0) : 0,
    instant: !mock,
    done: false,
    qms: qs.map(() => 0),
  };
}

/** Right answer? A question dropped in the official key counts as right for everyone. */
export const isRight = (q: Question, pick: number | null) => !!q.drop || (pick !== null && pick === q.ans);

export const sig = (q: Question) => `${q.en}|${q.expr ?? ''}`;

/** Count one answered question in the stats and the mistake notebook. */
export function settleAnswer(p: Profile, q: Question, pick: number | null, mode: string) {
  if (pick === null) return;
  const ok = isRight(q, pick);
  recordAnswer(p, q.ch, ok);
  const at = p.mistakes.findIndex((m) => sig(m.q) === sig(q));
  if (!ok) {
    if (at >= 0) p.mistakes[at].streak = 0;
    else p.mistakes = [{ q, streak: 0, d: dayKey() }, ...p.mistakes].slice(0, 80);
  } else if (at >= 0 && mode === 'mistakes') {
    // a question leaves the notebook after two correct answers on two different days
    const m = p.mistakes[at];
    if (m.okDay !== dayKey()) {
      m.streak += 1;
      m.okDay = dayKey();
    }
    if (m.streak >= 2) p.mistakes.splice(at, 1);
  }
}

export function scoreOf(s: QuizSession) {
  let right = 0;
  let wrong = 0;
  s.qs.forEach((q, i) => {
    if (isRight(q, s.picks[i])) right++;
    else if (s.picks[i] !== null) wrong++;
  });
  const skipped = s.qs.length - right - wrong;
  const timed = !s.instant;
  const per = s.marks ?? 2;
  const marks = timed ? Math.round((right * per - wrong * s.neg) * 100) / 100 : right;
  const outOf = timed ? s.qs.length * per : s.qs.length;
  return { right, wrong, skipped, marks, outOf, acc: right + wrong ? right / (right + wrong) : 0 };
}

export function finishQuiz(p: Profile) {
  const s = p.quiz;
  if (!s || s.done) return;
  if (!s.instant) s.qs.forEach((q, i) => settleAnswer(p, q, s.picks[i], s.mode));
  s.done = true;
  const sc = scoreOf(s);
  const pct = Math.round((sc.right / s.qs.length) * 100);
  p.best[s.mode] = Math.max(p.best[s.mode] ?? 0, pct);
  if (s.mode === 'daily') p.daily[dayKey()] = sc.right;
  if (!s.instant) {
    const rec: MockRec = { d: dayKey(), mode: s.mode, exam: p.settings.exam, title: s.title, marks: sc.marks, outOf: sc.outOf, right: sc.right, wrong: sc.wrong, skipped: sc.skipped, ms: s.elapsed, secs: sectionResults(s) };
    p.mocks = [...p.mocks, rec].slice(-60);
    if (s.mode === 'weekly') p.weekly[weekKey()] = { marks: sc.marks, outOf: sc.outOf, right: sc.right, n: s.qs.length, ms: s.elapsed, exam: p.settings.exam };
  }
}

export const WHYS: { id: Why; en: string; hi: string }[] = [
  { id: 'concept', en: 'Did not know it', hi: 'पता नहीं था' },
  { id: 'calc', en: 'Calculation slip', hi: 'गणना की चूक' },
  { id: 'misread', en: 'Misread the question', hi: 'प्रश्न गलत पढ़ा' },
  { id: 'guess', en: 'Guessed', hi: 'अंदाज़ा लगाया' },
  { id: 'time', en: 'Ran out of time', hi: 'समय कम पड़ा' },
];

/** Save why a question went wrong (error notebook). */
export function setWhy(p: Profile, q: Question, why: Why) {
  const m = p.mistakes.find((x) => sig(x.q) === sig(q));
  if (m) m.why = why;
}
export const whyOf = (p: Profile, q: Question): Why | undefined => p.mistakes.find((x) => sig(x.q) === sig(q))?.why;

/** Marks, accuracy and time for each section of a test. Tests without sections give one row. */
export function sectionResults(s: QuizSession): SecResult[] {
  const secs = s.secs?.length ? s.secs : [{ en: 'All questions', hi: 'सभी प्रश्न', n: s.qs.length }];
  const per = s.marks ?? 2;
  let at = 0;
  return secs.map((sec) => {
    const r: SecResult = { en: sec.en, hi: sec.hi, n: sec.n, right: 0, wrong: 0, skipped: 0, ms: 0, marks: 0, outOf: sec.n * per };
    for (let i = at; i < at + sec.n && i < s.qs.length; i++) {
      r.ms += s.qms?.[i] ?? 0;
      if (isRight(s.qs[i], s.picks[i])) r.right++;
      else if (s.picks[i] === null) r.skipped++;
      else r.wrong++;
    }
    r.marks = Math.round((r.right * per - r.wrong * s.neg) * 100) / 100;
    at += sec.n;
    return r;
  });
}

/** Right and wrong per topic, weakest first, and the slowest questions. */
export function topicResults(s: QuizSession) {
  const m = new Map<string, { ch: string; right: number; wrong: number; n: number }>();
  s.qs.forEach((q, i) => {
    const t = m.get(q.ch) ?? { ch: q.ch, right: 0, wrong: 0, n: 0 };
    t.n++;
    if (isRight(q, s.picks[i])) t.right++;
    else if (s.picks[i] !== null) t.wrong++;
    m.set(q.ch, t);
  });
  const topics = [...m.values()].sort((a, b) => a.right / a.n - b.right / b.n);
  const slow = s.qs.map((_, i) => ({ i, ms: s.qms?.[i] ?? 0 })).filter((x) => x.ms > 0).sort((a, b) => b.ms - a.ms).slice(0, 5);
  return { topics, slow };
}

/** A practice session from ready-made questions (used by Reasoning and the subject packs). */
export function customSession(mode: string, title: [string, string], qs: Question[]): QuizSession | null {
  if (!qs.length) return null;
  return { mode, title, qs: qs.map((q, i) => ({ ...q, id: `q${i}` })), i: 0, picks: qs.map(() => null), review: qs.map(() => false), elapsed: 0, limit: 0, neg: 0, instant: true, done: false, qms: qs.map(() => 0) };
}
