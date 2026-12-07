/**
 * Tiny maths-expression evaluator for formula strings such as "1/3 π r^2 h" or "sin A cos B + cos A sin B".
 * Supports + − × ÷, implicit multiplication, powers (^, ², ³), √, brackets and trig functions (angles in degrees).
 * Used to check Formula Builder answers (any mathematically equal order is accepted) and to generate numeric questions.
 */
import { hashStr } from './rng';

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'fn'; v: string } | { t: 'op'; v: string };

const FUNCS = ['cosec', 'sin', 'cos', 'tan', 'cot', 'sec'];
const FRACS: Record<string, string> = { '½': '(1/2)', '⅓': '(1/3)', '¼': '(1/4)', '¾': '(3/4)', '⅔': '(2/3)' };

export function normalize(src: string): string {
  return src
    .replace(/[½⅓¼¾⅔]/g, (m) => FRACS[m])
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/°/g, '');
}

function tokenize(src: string): Tok[] {
  const s = normalize(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const num = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (num) {
      out.push({ t: 'num', v: parseFloat(num[0]) });
      i += num[0].length;
      continue;
    }
    const fn = FUNCS.find((f) => s.startsWith(f, i));
    if (fn) {
      out.push({ t: 'fn', v: fn });
      i += fn.length;
      continue;
    }
    if (c === '√') {
      out.push({ t: 'fn', v: '√' });
      i++;
      continue;
    }
    if (/[A-Za-zα-ωΑ-ΩΔ]/.test(c)) {
      const id = /^[A-Za-zα-ωΑ-ΩΔ]\d*/.exec(s.slice(i))![0];
      out.push({ t: 'id', v: id });
      i += id.length;
      continue;
    }
    if ('+-*/^()'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${c}"`);
  }
  return out;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const FN: Record<string, (x: number) => number> = {
  sin: (x) => Math.sin(rad(x)),
  cos: (x) => Math.cos(rad(x)),
  tan: (x) => Math.tan(rad(x)),
  cot: (x) => 1 / Math.tan(rad(x)),
  sec: (x) => 1 / Math.cos(rad(x)),
  cosec: (x) => 1 / Math.sin(rad(x)),
  '√': (x) => Math.sqrt(x),
};

export type VarSource = Record<string, number> | ((name: string) => number);

/** absRoot: take √|x| so random test values never produce NaN (used only when comparing two expressions) */
export function evalExpr(src: string, vars: VarSource, absRoot = false): number {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && peek().v === v;
  const getVar = (name: string) => {
    if (name === 'π' && (typeof vars === 'function' || vars['π'] === undefined)) return Math.PI;
    const v = typeof vars === 'function' ? vars(name) : vars[name];
    if (v === undefined || Number.isNaN(v)) throw new Error(`Unknown variable ${name}`);
    return v;
  };
  const startsPrimary = () => {
    const t = peek();
    return !!t && (t.t === 'num' || t.t === 'id' || t.t === 'fn' || (t.t === 'op' && t.v === '('));
  };

  function expr(): number {
    let v = term();
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v;
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    for (;;) {
      if (isOp('*')) {
        p++;
        v *= unary();
      } else if (isOp('/')) {
        p++;
        v /= unary();
      } else if (startsPrimary()) {
        v *= power();
      } else break;
    }
    return v;
  }
  function unary(): number {
    if (isOp('-')) {
      p++;
      return -unary();
    }
    if (isOp('+')) {
      p++;
      return unary();
    }
    return power();
  }
  function power(): number {
    const base = primary();
    if (isOp('^')) {
      p++;
      return Math.pow(base, unary());
    }
    return base;
  }
  function primary(): number {
    const t = toks[p++];
    if (!t) throw new Error('Unexpected end');
    if (t.t === 'num') return t.v;
    if (t.t === 'id') return getVar(t.v);
    if (t.t === 'op' && t.v === '(') {
      const v = expr();
      if (!isOp(')')) throw new Error('Missing )');
      p++;
      return v;
    }
    if (t.t === 'fn') {
      let pow = 1;
      if (t.v !== '√' && isOp('^')) {
        p++;
        const n = toks[p++];
        if (!n || n.t !== 'num') throw new Error('Bad power');
        pow = n.v;
      }
      // argument: one factor; "2A" (number directly followed by a variable) counts as one argument
      const first = peek();
      let arg = t.v === '√' ? primary() : power();
      if (first?.t === 'num') {
        while (peek()?.t === 'id') arg *= power();
      }
      return Math.pow(FN[t.v](absRoot && t.v === '√' ? Math.abs(arg) : arg), pow);
    }
    throw new Error(`Unexpected "${t.v}"`);
  }

  const v = expr();
  if (p < toks.length) throw new Error('Unexpected trailing input');
  return v;
}

/** Deterministic pseudo-random value for a variable name, different for every trial. */
export function trialVars(trial: number): (name: string) => number {
  return (name) => (name === 'π' ? Math.PI : 1.3 + ((hashStr(`${name}#${trial}`) % 1000) / 1000) * 2.2);
}

/** True when two expressions give the same value for several random variable assignments. */
export function sameExpr(a: string, b: string): boolean {
  try {
    let valid = 0;
    for (let trial = 0; trial < 40 && valid < 4; trial++) {
      const va = evalExpr(a, trialVars(trial), true);
      const vb = evalExpr(b, trialVars(trial), true);
      const fa = Number.isFinite(va);
      const fb = Number.isFinite(vb);
      if (!fa && !fb) continue; // e.g. square root of a negative number for this trial
      if (fa !== fb) return false;
      if (Math.abs(va - vb) > 1e-6 * Math.max(1, Math.abs(va), Math.abs(vb))) return false;
      valid++;
    }
    return valid > 0;
  } catch {
    return false;
  }
}

/** Join formula pieces into one readable expression. */
export function joinParts(parts: readonly string[]): string {
  return parts
    .join(' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s+\^/g, '^');
}

export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const r = Math.round(n * 100) / 100;
  return (Number.isInteger(r) ? r.toString() : r.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')).replace('-', '−');
}
