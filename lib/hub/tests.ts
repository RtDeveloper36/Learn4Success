/** Test series: loads a test's questions (fetched once, then cached for offline use) and builds sessions from them. */
import { TEST_PACKS, type TestPack } from '@/content/tests-data';
import { withBase } from '@/lib/base';
import type { Pic, Question, QuizSession } from './types';
import { makeRng, shuffle } from './rng';

export interface RawQ {
  s: number; en: string; hi?: string; o: string[]; oh?: string[]; a: number; ex?: string; src?: string;
  img?: Pic; imgHi?: Pic; oimg?: (Pic | null)[]; oimgHi?: (Pic | null)[]; drop?: number;
}
export interface PackData { id: string; qs: RawQ[] }

export const packOf = (id: string): TestPack | undefined => TEST_PACKS.find((p) => p.id === id);

const cache = new Map<string, Promise<PackData>>();
export function loadPack(id: string): Promise<PackData> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(withBase(`/tests/${id}.json`)).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<PackData>;
    });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}

/** Chapter id used for topic analysis, e.g. "t:je25-ga:3" (pack, section index). */
export const packCh = (pack: string, sec: number) => `t:${pack}:${sec}`;

export function toQuestion(pack: TestPack, q: RawQ, i: number): Question {
  const ans = q.a >= 0 && q.a < q.o.length ? q.a : -1;
  const right = ans >= 0 ? q.o[ans] : '';
  const rightHi = ans >= 0 ? (q.oh?.[ans] ?? right) : '';
  const fallbackEn = ans >= 0 ? `Correct answer: ${right}` : '';
  const fallbackHi = ans >= 0 ? `सही उत्तर: ${rightHi}` : '';
  const drop = !!q.drop;
  const dropEn = 'SSC dropped this question in the final key, so everyone gets the marks.';
  const dropHi = 'SSC ने अंतिम उत्तर-कुंजी में यह प्रश्न रद्द किया, इसलिए सभी को अंक मिलते हैं।';
  return {
    id: `q${i}`,
    ch: packCh(pack.id, q.s),
    en: q.en,
    hi: q.hi || (q.imgHi ? '' : q.en),
    opts: q.o,
    optsHi: q.oh && q.oh.length === q.o.length ? q.oh : undefined,
    ans,
    exEn: [drop ? dropEn : '', q.ex || fallbackEn].filter(Boolean).join(' '),
    exHi: [drop ? dropHi : '', q.ex ? q.ex : fallbackHi].filter(Boolean).join(' '),
    ...(q.img ? { img: q.img } : {}),
    ...(q.imgHi ? { imgHi: q.imgHi } : {}),
    ...(q.oimg ? { optImg: q.oimg } : {}),
    ...(q.oimgHi ? { optImgHi: q.oimgHi } : {}),
    ...(drop ? { drop: true } : {}),
    ...(q.src ? { src: q.src } : {}),
  };
}

export type PackKind = { k: 'full' } | { k: 'section'; sec: number } | { k: 'random'; n: number };

/** Mode id stored with results, so each test keeps its own history: pack:<id>, pack:<id>:s<n>, pack:<id>:r */
export const packMode = (id: string, kind: PackKind) => `pack:${id}${kind.k === 'section' ? `:s${kind.sec}` : kind.k === 'random' ? ':r' : ''}`;

export function buildPackSession(pack: TestPack, data: PackData, kind: PackKind, practice: boolean, seed: number): QuizSession | null {
  let picked = data.qs.map((q, i) => ({ q, i }));
  if (kind.k === 'section') picked = picked.filter((x) => x.q.s === kind.sec);
  if (kind.k === 'random') {
    const rng = makeRng(seed);
    picked = shuffle(rng, picked).slice(0, kind.n).sort((a, b) => a.q.s - b.q.s || a.i - b.i);
  }
  if (!picked.length) return null;
  const qs = picked.map((x, i) => toQuestion(pack, x.q, i));
  const secs: { en: string; hi: string; n: number }[] = [];
  for (const x of picked) {
    const sec = pack.sections[x.q.s];
    const last = secs[secs.length - 1];
    if (last && last.en === sec.en) last.n++;
    else secs.push({ en: sec.en, hi: sec.hi, n: 1 });
  }
  const label: [string, string] =
    kind.k === 'section' ? [`${pack.sections[kind.sec].en}`, `${pack.sections[kind.sec].hi}`]
    : kind.k === 'random' ? [`${kind.n} random questions`, `${kind.n} चुनिंदा प्रश्न`]
    : ['Full test', 'पूरा टेस्ट'];
  return {
    mode: packMode(pack.id, kind),
    title: [`${pack.en} · ${label[0]}`, `${pack.hi} · ${label[1]}`],
    qs,
    i: 0,
    picks: qs.map(() => null),
    review: qs.map(() => false),
    elapsed: 0,
    limit: practice ? 0 : qs.length * pack.secPerQ,
    neg: practice ? 0 : pack.neg,
    marks: practice ? undefined : pack.marks,
    instant: practice,
    done: false,
    qms: qs.map(() => 0),
    secs: practice ? undefined : secs,
  };
}

/** Name of a test section from its chapter id ("t:<pack>:<index>"). */
export function packSectionName(ch: string, hi: boolean): string | null {
  const m = /^t:(.+):(\d+)$/.exec(ch);
  if (!m) return null;
  const sec = packOf(m[1])?.sections[Number(m[2])];
  return sec ? (hi ? sec.hi : sec.en) : null;
}
