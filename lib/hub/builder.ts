/** Formula Builder game state (saved after every tap, so a refresh keeps the pieces in their slots). */
import { FORMULA_BY_ID, type ChapterId } from '@/content/formulas';
import type { BuilderSession, Profile } from './types';
import { joinParts, sameExpr } from './expr';
import { builderPool, exprOf, wrongPieces } from './questions';
import { makeRng, newSeed, shuffle } from './rng';
import { recordAnswer } from './store';

export const ROUND_SECONDS = 45;

function piecesFor(id: string, level: 0 | 1 | 2, seed: number): string[] {
  const f = FORMULA_BY_ID[id];
  const rng = makeRng(seed);
  const wrong = level === 0 ? [] : wrongPieces(f, rng, level === 1 ? 2 : 3);
  return shuffle(rng, [...f.parts!, ...wrong]);
}

export function newBuilder(level: 0 | 1 | 2, chapters: ChapterId[] | 'all', rounds = 6): BuilderSession | null {
  const seed = newSeed();
  const pool = shuffle(makeRng(seed), builderPool(chapters)).slice(0, rounds);
  if (!pool.length) return null;
  const ids = pool.map((f) => f.id);
  return { level, ids, round: 0, pieces: piecesFor(ids[0], level, seed), placed: [], verdict: null, results: [], elapsed: 0 };
}

export const builtExpr = (b: BuilderSession) => joinParts(b.placed.map((i) => b.pieces[i]));

/** Any mathematically equal order is accepted. */
export function isBuiltCorrect(b: BuilderSession): boolean {
  const f = FORMULA_BY_ID[b.ids[b.round]];
  const built = builtExpr(b);
  return built === exprOf(f) || sameExpr(built, exprOf(f));
}

export function checkBuilder(p: Profile) {
  const b = p.builder;
  if (!b || b.verdict !== null) return;
  b.verdict = isBuiltCorrect(b);
  recordAnswer(p, FORMULA_BY_ID[b.ids[b.round]].ch, b.verdict);
}

export function nextBuilderRound(p: Profile) {
  const b = p.builder;
  if (!b || b.verdict === null) return;
  b.results.push(b.verdict);
  b.round += 1;
  b.placed = [];
  b.verdict = null;
  b.elapsed = 0;
  if (b.round < b.ids.length) b.pieces = piecesFor(b.ids[b.round], b.level, newSeed());
  else {
    b.pieces = [];
    const pct = Math.round((b.results.filter(Boolean).length / b.ids.length) * 100);
    p.best.builder = Math.max(p.best.builder ?? 0, pct);
  }
}
