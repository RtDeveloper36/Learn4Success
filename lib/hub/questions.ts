/** Question generators. All are pure functions of a seeded random generator, so they are easy to test. */
import { CHAPTERS, FORMULAS, type ChapterId, type Formula } from '@/content/formulas';
import type { Question } from './types';
import { evalExpr, fmtNum, joinParts, sameExpr } from './expr';
import { factsOf, nearOptions, type SetId } from './facts';
import { type Rng, makeRng, pick, shuffle } from './rng';

const OPS = new Set(['×', '+', '−', '/', '(', ')', '=']);
const SWAPS: [RegExp, string][] = [
  [/\^2/, '^3'],
  [/\^3/, '^2'],
  [/^1\/3$/, '1/2'],
  [/^1\/2$/, '1/3'],
  [/^4\/3$/, '3/4'],
  [/^2\/3$/, '1/3'],
  [/^2$/, '4'],
  [/^4$/, '2'],
  [/^3$/, '2'],
  [/^6$/, '4'],
  [/\+/, '−'],
  [/−/, '+'],
  [/^π$/, '2π'],
  [/sin/, 'cos'],
  [/cos/, 'sin'],
  [/tan/, 'cot'],
  [/√3/, '√2'],
  [/√2/, '√3'],
  [/^h$/, 'l'],
  [/^l$/, 'h'],
  [/^r$/, 'h'],
  [/^100$/, '10'],
  [/360/, '180'],
  [/180/, '360'],
];

/** Wrong versions of one formula piece. */
export function mutations(part: string): string[] {
  const out: string[] = [];
  for (const [re, to] of SWAPS) if (re.test(part)) out.push(part.replace(re, to));
  return [...new Set(out)].filter((x) => x !== part);
}

export const exprOf = (f: Formula) => joinParts(f.parts ?? []);
const withPart = (f: Formula, i: number, repl: string) => joinParts(f.parts!.map((p, k) => (k === i ? repl : p)));

/** Wrong pieces to mix into the Formula Builder (each one really makes the formula wrong when used). */
export function wrongPieces(f: Formula, rng: Rng, n: number): string[] {
  const parts = f.parts ?? [];
  const correct = exprOf(f);
  const cands: string[] = [];
  parts.forEach((p, i) => {
    if (OPS.has(p)) return;
    for (const m of mutations(p)) if (!parts.includes(m) && !sameExpr(withPart(f, i, m), correct)) cands.push(m);
  });
  for (const g of ['2', '1/2', 'π', '4', '3']) if (!parts.includes(g)) cands.push(g);
  return shuffle(rng, [...new Set(cands)]).slice(0, n);
}

const givenText = (set: Record<string, number>) =>
  Object.entries(set)
    .map(([k, v]) => `${k} = ${fmtNum(v)}`)
    .join(', ');

let counter = 0;
const qid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${counter++}`;

/** "Find the volume of a cone when r = 7, h = 24" */
export function numericQ(f: Formula, rng: Rng): Question | null {
  if (!f.parts || !f.sets?.length) return null;
  const set = pick(rng, f.sets);
  const e = exprOf(f);
  const usesPi = e.includes('π');
  const ans = evalExpr(e, { ...set, π: 22 / 7 });
  if (!Number.isFinite(ans)) return null;
  const opts = new Set<string>([fmtNum(ans)]);
  const mult = shuffle(rng, [2, 0.5, 3, 1.5, 0.75, 1.25, 4 / 3, 2 / 3, 1.1, 0.9]);
  for (const m of mult) {
    if (opts.size >= 4) break;
    opts.add(fmtNum(ans === 0 ? m * 4 : ans * m));
  }
  const list = shuffle(rng, [...opts]);
  const pi = usesPi ? ' (π = 22/7)' : '';
  return {
    id: qid('n'),
    ch: f.ch,
    fid: f.id,
    fig: f.fig,
    en: `${f.en}: find the value when ${givenText(set)}${pi}.`,
    hi: `${f.hi}: मान ज्ञात कीजिए, जब ${givenText(set)}${pi}।`,
    opts: list,
    ans: list.indexOf(fmtNum(ans)),
    exEn: `${f.lhs ?? ''} = ${e} = ${fmtNum(ans)}`,
    exHi: `${f.lhs ?? ''} = ${e} = ${fmtNum(ans)}`,
  };
}

/** A formula with one piece hidden. */
export function missingQ(f: Formula, rng: Rng): Question | null {
  if (!f.parts || f.parts.length < 3) return null;
  const correct = exprOf(f);
  const idxs = shuffle(rng, f.parts.map((_, i) => i).filter((i) => !OPS.has(f.parts![i])));
  for (const i of idxs) {
    const part = f.parts[i];
    const pool = [...mutations(part), ...f.parts.filter((p) => !OPS.has(p) && p !== part), '2', '1/2', 'π', '3', '4'];
    const wrong = [...new Set(pool)].filter((w) => w !== part && !sameExpr(withPart(f, i, w), correct));
    if (wrong.length < 3) continue;
    const opts = shuffle(rng, [part, ...shuffle(rng, wrong).slice(0, 3)]);
    return {
      id: qid('m'),
      ch: f.ch,
      fid: f.id,
      fig: f.fig,
      en: `${f.en}: which piece is missing?`,
      hi: `${f.hi}: कौन-सा भाग छूटा है?`,
      expr: `${f.lhs ?? ''} = ${withPart(f, i, '▢')}`,
      opts,
      ans: opts.indexOf(part),
      exEn: `${f.lhs ?? ''} = ${correct}`,
      exHi: `${f.lhs ?? ''} = ${correct}`,
    };
  }
  return null;
}

/** Is this formula written correctly? */
export function rightWrongQ(f: Formula, rng: Rng): Question | null {
  if (!f.parts) return null;
  const correct = exprOf(f);
  let shown = correct;
  let isRight = rng() < 0.5;
  if (!isRight) {
    const cands: string[] = [];
    f.parts.forEach((p, i) => {
      for (const m of mutations(p)) {
        const e = withPart(f, i, m);
        if (!sameExpr(e, correct)) cands.push(e);
      }
    });
    if (cands.length) shown = pick(rng, cands);
    else isRight = true;
  }
  return {
    id: qid('r'),
    ch: f.ch,
    fid: f.id,
    fig: f.fig,
    en: `${f.en}: is this formula correct?`,
    hi: `${f.hi}: क्या यह सूत्र सही है?`,
    expr: `${f.lhs ?? ''} = ${shown}`,
    opts: ['✓ Correct', '✗ Wrong'],
    optsHi: ['✓ सही', '✗ गलत'],
    ans: isRight ? 0 : 1,
    exEn: `Correct formula: ${f.lhs ?? ''} = ${correct}`,
    exHi: `सही सूत्र: ${f.lhs ?? ''} = ${correct}`,
  };
}

/** Pick the right formula for a name. */
export function nameQ(f: Formula, rng: Rng): Question | null {
  if (!f.parts) return null;
  const correct = exprOf(f);
  const others = shuffle(
    rng,
    FORMULAS.filter((o) => o.parts && o.id !== f.id && o.ch === f.ch && !!o.idn === !!f.idn).map(exprOf),
  ).filter((e) => !sameExpr(e, correct));
  const uniq = [...new Set(others)].slice(0, 3);
  if (uniq.length < 3) return null;
  const opts = shuffle(rng, [correct, ...uniq]);
  return {
    id: qid('f'),
    ch: f.ch,
    fid: f.id,
    fig: f.fig,
    en: f.idn ? `${f.lhs} = ?` : `Which is the formula for: ${f.en}?`,
    hi: f.idn ? `${f.lhs} = ?` : `इसका सूत्र कौन-सा है: ${f.hi}?`,
    opts,
    ans: opts.indexOf(correct),
    exEn: `${f.lhs ?? ''} = ${correct}`,
    exHi: `${f.lhs ?? ''} = ${correct}`,
  };
}

export const TRIG_ANGLES = [0, 30, 45, 60, 90];
export const TRIG_TABLE: Record<string, string[]> = {
  sin: ['0', '1/2', '1/√2', '√3/2', '1'],
  cos: ['1', '√3/2', '1/√2', '1/2', '0'],
  tan: ['0', '1/√3', '1', '√3', '∞'],
  cot: ['∞', '√3', '1', '1/√3', '0'],
  sec: ['1', '2/√3', '√2', '2', '∞'],
  cosec: ['∞', '2', '√2', '2/√3', '1'],
};

export function trigQ(rng: Rng): Question {
  const fn = pick(rng, Object.keys(TRIG_TABLE));
  const i = Math.floor(rng() * 5);
  const ans = TRIG_TABLE[fn][i];
  const pool = ['0', '1/2', '1/√2', '√3/2', '1', '√3', '1/√3', '2', '2/√3', '√2', '∞'].filter((v) => v !== ans);
  const opts = shuffle(rng, [ans, ...shuffle(rng, pool).slice(0, 3)]);
  return {
    id: qid('t'),
    ch: 'trig',
    en: `${fn} ${TRIG_ANGLES[i]}° = ?   (∞ means not defined)`,
    hi: `${fn} ${TRIG_ANGLES[i]}° = ?   (∞ का अर्थ: परिभाषित नहीं)`,
    opts,
    ans: opts.indexOf(ans),
    exEn: `${fn} ${TRIG_ANGLES[i]}° = ${ans}`,
    exHi: `${fn} ${TRIG_ANGLES[i]}° = ${ans}`,
  };
}

export function factQ(rng: Rng, set?: SetId): Question {
  const s = set ?? pick(rng, ['sq', 'cb', 'tb', 'pc'] as SetId[]);
  const f = pick(rng, factsOf(s, s === 'tb' ? 11 : 11));
  const opts = shuffle(rng, nearOptions(rng, f).map(fmtNum));
  const q = s === 'pc' ? f.q : `${f.q} = ?`;
  return { id: qid('s'), ch: 'speed', en: q, hi: q, opts, ans: opts.indexOf(fmtNum(f.a)), exEn: `${f.q.replace(' = ? %', '')} = ${fmtNum(f.a)}${s === 'pc' ? '%' : ''}`, exHi: `${f.q.replace(' = ? %', '')} = ${fmtNum(f.a)}${s === 'pc' ? '%' : ''}` };
}

export type QKind = 'numeric' | 'missing' | 'rightwrong' | 'name' | 'trig' | 'fact';

const MAKERS: Record<Exclude<QKind, 'trig' | 'fact'>, (f: Formula, rng: Rng) => Question | null> = {
  numeric: numericQ,
  missing: missingQ,
  rightwrong: rightWrongQ,
  name: nameQ,
};

export interface QuizSpec {
  chapters: ChapterId[] | 'all';
  kinds: QKind[];
  n: number;
  seed: number;
}

/** Build a quiz. The same spec always gives the same questions. */
export function buildQuiz(spec: QuizSpec): Question[] {
  const rng = makeRng(spec.seed);
  const chapters = spec.chapters === 'all' ? CHAPTERS.map((c) => c.id) : spec.chapters;
  const pool = FORMULAS.filter((f) => f.parts && chapters.includes(f.ch));
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < spec.n && guard++ < spec.n * 30) {
    const kind = pick(rng, spec.kinds);
    let q: Question | null = null;
    if (kind === 'trig') {
      if (chapters.includes('trig')) q = trigQ(rng);
    } else if (kind === 'fact') {
      q = factQ(rng);
    } else if (pool.length) {
      q = MAKERS[kind](pick(rng, pool), rng);
    }
    if (!q) continue;
    const sig = `${q.en}|${q.expr ?? ''}`;
    if (seen.has(sig) && guard < spec.n * 20) continue;
    seen.add(sig);
    out.push({ ...q, id: `q${out.length}` });
  }
  return out;
}

/** Formulas that can be used in the Formula Builder game. */
export const builderPool = (chapters: ChapterId[] | 'all') =>
  FORMULAS.filter((f) => f.parts && f.parts.length >= 3 && f.parts.length <= 9 && (chapters === 'all' || chapters.includes(f.ch)));
