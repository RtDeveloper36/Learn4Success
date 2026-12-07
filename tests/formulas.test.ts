import { describe, expect, it } from 'vitest';
import { FORMULAS, FORMULA_BY_ID } from '../content/formulas';
import { evalExpr, joinParts, sameExpr } from '../lib/hub/expr';

const rhs = (id: string) => joinParts(FORMULA_BY_ID[id].parts!);
const val = (id: string, vars: Record<string, number>) => evalExpr(rhs(id), vars);

describe('formula bank', () => {
  it('has unique ids and bilingual names', () => {
    expect(new Set(FORMULAS.map((f) => f.id)).size).toBe(FORMULAS.length);
    for (const f of FORMULAS) {
      expect(f.en.length).toBeGreaterThan(0);
      expect(f.hi.length).toBeGreaterThan(0);
      expect(f.parts || f.show || f.note).toBeTruthy();
    }
  });

  it('every calculable formula parses and gives a finite number', () => {
    for (const f of FORMULAS.filter((x) => x.parts)) {
      const e = joinParts(f.parts!);
      expect(sameExpr(e, e), `${f.id}: ${e}`).toBe(true);
      for (const set of f.sets ?? []) expect(Number.isFinite(evalExpr(e, set)), `${f.id} set`).toBe(true);
    }
  });

  it('every identity is true (lhs = rhs)', () => {
    for (const f of FORMULAS.filter((x) => x.idn)) {
      expect(sameExpr(f.lhs!, joinParts(f.parts!)), `${f.id}: ${f.lhs} = ${joinParts(f.parts!)}`).toBe(true);
    }
  });

  it('mensuration formulas match known answers', () => {
    const pi = Math.PI;
    const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);
    close(val('sq-area', { a: 5 }), 25);
    close(val('sq-peri', { a: 5 }), 20);
    close(val('sq-diag', { a: 5 }), 5 * Math.SQRT2);
    close(val('rect-area', { l: 8, b: 3 }), 24);
    close(val('rect-peri', { l: 8, b: 3 }), 22);
    close(val('rect-diag', { l: 4, b: 3 }), 5);
    close(val('path-out', { l: 20, b: 10, w: 2 }), 24 * 14 - 200);
    close(val('path-in', { l: 20, b: 10, w: 2 }), 200 - 16 * 6);
    close(val('tri-area', { b: 10, h: 6 }), 30);
    close(val('tri-heron', { a: 3, b: 4, c: 5, s: 6 }), 6);
    close(val('tri-heron', { a: 13, b: 14, c: 15, s: 21 }), 84);
    close(val('eq-area', { a: 2 }), Math.sqrt(3));
    close(val('eq-height', { a: 2 }), Math.sqrt(3));
    close(val('iso-area', { a: 5, b: 6 }), 12);
    close(val('circ-area', { r: 2 }), 4 * pi);
    close(val('circ-circum', { r: 2 }), 4 * pi);
    close(val('semi-area', { r: 2 }), 2 * pi);
    close(val('semi-peri', { r: 2 }), 2 * pi + 4);
    close(val('sector-area', { r: 6, θ: 60 }), 6 * pi);
    close(val('arc-len', { r: 6, θ: 60 }), 2 * pi);
    close(val('ring-area', { R: 5, r: 3 }), 16 * pi);
    close(val('para-area', { b: 7, h: 4 }), 28);
    close(val('rhom-area', { d1: 6, d2: 8 }), 24);
    close(val('rhom-side', { d1: 6, d2: 8 }), 5);
    close(val('trap-area', { a: 6, b: 10, h: 4 }), 32);
    close(val('hex-area', { a: 2 }), 6 * Math.sqrt(3));
    close(val('quad-area', { d: 10, p: 3, q: 5 }), 40);
    close(val('cube-vol', { a: 3 }), 27);
    close(val('cube-tsa', { a: 3 }), 54);
    close(val('cube-lsa', { a: 3 }), 36);
    close(val('cube-diag', { a: 3 }), 3 * Math.sqrt(3));
    close(val('cuboid-vol', { l: 2, b: 3, h: 4 }), 24);
    close(val('cuboid-tsa', { l: 2, b: 3, h: 4 }), 52);
    close(val('cuboid-lsa', { l: 2, b: 3, h: 4 }), 40);
    close(val('cuboid-diag', { l: 2, b: 3, h: 6 }), 7);
    close(val('cyl-vol', { r: 2, h: 5 }), 20 * pi);
    close(val('cyl-csa', { r: 2, h: 5 }), 20 * pi);
    close(val('cyl-tsa', { r: 2, h: 5 }), 28 * pi);
    close(val('hcyl-vol', { R: 3, r: 2, h: 4 }), 20 * pi);
    close(val('cone-vol', { r: 3, h: 4 }), 12 * pi);
    close(val('cone-slant', { r: 3, h: 4 }), 5);
    close(val('cone-csa', { r: 3, l: 5 }), 15 * pi);
    close(val('cone-tsa', { r: 3, l: 5 }), 24 * pi);
    close(val('frus-vol', { R: 2, r: 1, h: 3 }), 7 * pi);
    close(val('frus-csa', { R: 2, r: 1, l: 3 }), 9 * pi);
    close(val('sph-vol', { r: 3 }), 36 * pi);
    close(val('sph-sa', { r: 3 }), 36 * pi);
    close(val('hemi-vol', { r: 3 }), 18 * pi);
    close(val('hemi-csa', { r: 3 }), 18 * pi);
    close(val('hemi-tsa', { r: 3 }), 27 * pi);
    close(val('shell-vol', { R: 3, r: 0 }), 36 * pi);
    close(val('pyr-vol', { B: 9, h: 4 }), 12);
    close(val('pyr-lsa', { P: 12, l: 5 }), 30);
    close(val('tetra-vol', { a: 2 }), 8 / (6 * Math.SQRT2));
    close(val('tetra-tsa', { a: 2 }), 4 * Math.sqrt(3));
  });

  it('other formulas match known answers', () => {
    const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);
    close(val('tr-pyth', { p: 5, b: 12 }), 13);
    close(val('tr-inr', { Δ: 6, s: 6 }), 1);
    close(val('tr-circr', { a: 3, b: 4, c: 5, Δ: 6 }), 2.5);
    close(val('tr-eq-inr', { a: 6 }), Math.sqrt(3));
    close(val('tr-eq-circr', { a: 6 }), 2 * Math.sqrt(3));
    close(val('tr-rt-inr', { p: 3, b: 4, h: 5 }), 1);
    close(val('ci-tanlen', { d: 13, r: 5 }), 12);
    close(val('ci-dct', { d: 13, R: 8, r: 3 }), 12);
    close(val('ci-tct', { d: 13, R: 3, r: 2 }), 12);
    close(val('pg-sum', { n: 6 }), 720);
    close(val('pg-int', { n: 6 }), 120);
    close(val('pg-ext', { n: 6 }), 60);
    close(val('pg-diag', { n: 6 }), 9);
    close(val('cg-dist', { x1: 1, y1: 2, x2: 4, y2: 6 }), 5);
    close(val('cg-slope', { x1: 1, y1: 2, x2: 3, y2: 8 }), 3);
    close(val('tg-max', { a: 3, b: 4 }), 5);
    close(val('al-sumr', { a: 1, b: -5 }), 5);
    close(val('al-apn', { a: 3, d: 4, n: 10 }), 39);
    close(val('al-aps', { a: 3, d: 4, n: 10 }), 210);
    close(val('al-gpn', { a: 2, r: 3, n: 4 }), 54);
    close(val('al-gps', { a: 2, r: 3, n: 4 }), 80);
    close(val('al-gpinf', { a: 6, r: 0.5 }), 12);
    close(val('nm-sumn', { n: 100 }), 5050);
    close(val('nm-sumsq', { n: 10 }), 385);
    close(val('nm-sumcb', { n: 10 }), 3025);
    close(val('nm-odd', { n: 10 }), 100);
    close(val('nm-even', { n: 10 }), 110);
    close(val('ar-succ', { a: 10, b: 20 }), 32);
    close(val('ar-succ', { a: 20, b: -20 }), -4);
    close(val('ar-profit', { S: 600, C: 500 }), 20);
    close(val('ar-sp', { C: 500, p: 20 }), 600);
    close(val('ar-disc', { M: 800, S: 680 }), 15);
    close(val('ar-sdisc', { a: 10, b: 20 }), 28);
    close(val('ar-si', { P: 5000, R: 8, T: 3 }), 1200);
    close(val('ar-ci', { P: 1000, R: 10, T: 2 }), 1210);
    close(val('ar-cisi2', { P: 1000, R: 10 }), 10);
    close(val('ar-cisi3', { P: 1000, R: 10 }), 31);
    close(val('ar-avgspeed', { x: 40, y: 60 }), 48);
    close(val('ar-work', { x: 10, y: 15 }), 6);
    close(val('ar-train', { a: 120, b: 180, u: 10, v: 20 }), 10);
    close(val('ar-boat', { d: 18, u: 12 }), 15);
    close(val('ar-stream', { d: 18, u: 12 }), 3);
    close(val('ar-meanp', { a: 4, b: 9 }), 6);
  });

  it('evaluator handles trig values in degrees', () => {
    expect(evalExpr('sin 30', {})).toBeCloseTo(0.5, 9);
    expect(evalExpr('tan 45', {})).toBeCloseTo(1, 9);
    expect(evalExpr('cos 60 + sin^2 45', {})).toBeCloseTo(1, 9);
  });

  it('accepts equal orders and rejects wrong formulas', () => {
    expect(sameExpr('1/3 π r^2 h', 'r^2 π h 1/3')).toBe(true);
    expect(sameExpr('1/3 × π × r^2 × h', 'π r^2 h / 3')).toBe(true);
    expect(sameExpr('2 π r (r+h)', '2 π r (h+r)')).toBe(true);
    expect(sameExpr('1/3 π r^2 h', '1/3 π r^3 h')).toBe(false);
    expect(sameExpr('4/3 π r^3', '3/4 π r^3')).toBe(false);
    expect(sameExpr('π r l', 'π r h')).toBe(false);
    expect(sameExpr('2 π r', '2 π ×')).toBe(false);
  });
});
