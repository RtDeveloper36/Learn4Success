/** Turns fact sets (pairs and ordered lists) into quiz questions and flashcards. */
import { SETS, SET_BY_ID, type FactSet, type OrderSet, type PairSet, type SubjectId } from '@/content/sets';
import type { Question } from './types';
import { type Rng, makeRng, pick, shuffle } from './rng';

const fill = (tpl: string, x: string) => tpl.replace('{x}', x);
const uniq = <T,>(a: T[]) => [...new Set(a)];

function pairQ(set: PairSet, rng: Rng): Question | null {
  const item = pick(rng, set.items);
  const reverse = !!set.qr && rng() < 0.4;
  const key = reverse ? 'a' : 'b';
  const keyHi = reverse ? 'aHi' : 'bHi';
  const answer = item[key];
  // an option is wrong only if it is not also correct for this prompt
  const prompt = reverse ? item.b : item.a;
  const alsoRight = new Set(set.items.filter((o) => (reverse ? o.b : o.a) === prompt).map((o) => o[key]));
  const pool = uniq(set.items.map((o) => o[key])).filter((v) => !alsoRight.has(v));
  if (pool.length < 3) return null;
  const wrong = shuffle(rng, pool).slice(0, 3);
  const opts = shuffle(rng, [answer, ...wrong]);
  const hiOf = (v: string) => set.items.find((o) => o[key] === v)?.[keyHi] ?? v;
  const tpl = reverse ? set.qr! : set.q;
  return {
    id: '',
    ch: set.subj[0],
    en: fill(tpl[0], reverse ? item.b : item.a),
    hi: fill(tpl[1], reverse ? item.bHi : item.aHi),
    opts,
    optsHi: opts.map(hiOf),
    ans: opts.indexOf(answer),
    exEn: `${item.a} → ${item.b}`,
    exHi: `${item.aHi} → ${item.bHi}`,
  };
}

function orderQ(set: OrderSet, rng: Rng): Question | null {
  const n = set.items.length;
  if (n < 3) return null;
  const type = Math.floor(rng() * 3);
  const names = set.items.map((o) => o.en);
  const hiOf = (v: string) => set.items.find((o) => o.en === v)?.hi ?? v;
  let en: string;
  let hi: string;
  let answer: string;
  if (type === 0) {
    const i = Math.floor(rng() * (n - 1));
    answer = names[i + 1];
    en = `${set.en}: which comes just after "${names[i]}"?`;
    hi = `${set.hi}: "${set.items[i].hi}" के ठीक बाद क्या आता है?`;
  } else if (type === 1) {
    const i = 1 + Math.floor(rng() * (n - 1));
    answer = names[i - 1];
    en = `${set.en}: which comes just before "${names[i]}"?`;
    hi = `${set.hi}: "${set.items[i].hi}" के ठीक पहले क्या आता है?`;
  } else {
    const i = Math.floor(rng() * Math.min(n, 12));
    answer = names[i];
    en = `${set.en}: which is number ${i + 1} in the order?`;
    hi = `${set.hi}: क्रम में ${i + 1} नंबर पर क्या है?`;
  }
  const wrong = shuffle(rng, names.filter((v) => v !== answer)).slice(0, 3);
  const opts = shuffle(rng, [answer, ...wrong]);
  const order = set.items.map((o, k) => `${k + 1}. ${o.en}`).slice(0, 8).join('  ');
  const orderHi = set.items.map((o, k) => `${k + 1}. ${o.hi}`).slice(0, 8).join('  ');
  return { id: '', ch: set.subj[0], en, hi, opts, optsHi: opts.map(hiOf), ans: opts.indexOf(answer), exEn: order + (n > 8 ? ' …' : ''), exHi: orderHi + (n > 8 ? ' …' : '') };
}

export const setQ = (set: FactSet, rng: Rng): Question | null => (set.kind === 'pairs' ? pairQ(set, rng) : orderQ(set, rng));

/** A quiz from the given sets. The same seed always gives the same questions. */
export function buildSetQuiz(sets: readonly FactSet[], n: number, seed: number): Question[] {
  const rng = makeRng(seed);
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  // bigger sets are asked more often
  const weighted = sets.flatMap((s) => Array.from({ length: Math.max(1, Math.round(s.items.length / 5)) }, () => s));
  while (out.length < n && weighted.length && guard++ < n * 40) {
    const q = setQ(pick(rng, weighted), rng);
    if (!q) continue;
    if (seen.has(q.en) && guard < n * 25) continue;
    seen.add(q.en);
    out.push({ ...q, id: `q${out.length}` });
  }
  return out;
}

export const subjectSets = (subjects: SubjectId[]) => SETS.filter((s) => s.subj.some((x) => subjects.includes(x)));

/* ───────── flashcards for any fact ───────── */
export interface Card {
  id: string;
  label: [string, string];
  front: [string, string];
  back: [string, string];
  note?: string;
}

export const cardId = (setId: string, i: number) => `s:${setId}:${i}`;

export function cardsOfSet(set: FactSet): Card[] {
  if (set.kind === 'pairs') {
    return set.items.map((o, i) => ({ id: cardId(set.id, i), label: [set.en, set.hi], front: [fill(set.q[0], o.a), fill(set.q[1], o.aHi)], back: [o.b, o.bHi] }));
  }
  return set.items.map((o, i) => ({
    id: cardId(set.id, i),
    label: [set.en, set.hi],
    front: [`Which is number ${i + 1} in the order?`, `क्रम में ${i + 1} नंबर पर क्या है?`],
    back: [o.en, o.hi],
    note: o.note,
  }));
}

export function setCardById(id: string): Card | null {
  const [, setId, idx] = id.split(':');
  const set = SET_BY_ID[setId];
  if (!set) return null;
  return cardsOfSet(set)[Number(idx)] ?? null;
}
