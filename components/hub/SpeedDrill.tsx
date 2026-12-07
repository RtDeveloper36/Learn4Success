'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Delete, Timer } from 'lucide-react';
import { type Fact, nearOptions, nextFact, sameAnswer } from '@/lib/hub/facts';
import { fmtNum } from '@/lib/hub/expr';
import { makeRng, newSeed, shuffle } from '@/lib/hub/rng';
import { feedback } from '@/lib/hub/sound';
import { bumpDay, useHub, useP, useT, useUp } from '@/lib/hub/store';
import { Confetti, Ring } from './ui';

export type DrillMode = 'flash' | 'sprint' | 'fall';

interface Shown {
  fact: Fact;
  /** text of the question; may be the "missing number" form */
  q: string;
  a: number;
  opts: number[];
}

function present(fact: Fact, rng: () => number): Shown {
  // tables are sometimes asked as "17 × ? = 221"
  if (fact.set === 'tb' && rng() < 0.3) {
    const [a, b] = fact.key.slice(3).split('x').map(Number);
    const wrong = shuffle(rng, [b + 1, b - 1, b + 2, b - 2, b + 3].filter((x) => x > 0 && x !== b)).slice(0, 3);
    return { fact, q: `${a} × ? = ${a * b}`, a: b, opts: shuffle(rng, [b, ...wrong]) };
  }
  return { fact, q: fact.set === 'pc' ? fact.q : `${fact.q} = ?`, a: fact.a, opts: shuffle(rng, nearOptions(rng, fact)) };
}

const TOTAL_FLASH = 20;
const SPRINT_MS = 60000;
const FALL_MS = 6500;

export function SpeedDrill({ pool, mode, bestKey, onExit }: { pool: Fact[]; mode: DrillMode; bestKey: string; onExit: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const rng = useMemo(() => makeRng(newSeed()), []);
  const pickNext = useCallback((avoid?: string) => present(nextFact(rng, pool, useHub.getState().profiles[useHub.getState().activeId]?.facts ?? {}, avoid), rng), [pool, rng]);
  const [cur, setCur] = useState<Shown>(() => pickNext());
  const [input, setInput] = useState('');
  const [count, setCount] = useState(0);
  const [right, setRight] = useState(0);
  const [flash, setFlash] = useState<null | { ok: boolean; a: number }>(null);
  const [startAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [lives, setLives] = useState(3);
  const [over, setOver] = useState(false);
  const shownAt = useRef(0);
  const savedBest = useRef(false);

  const elapsed = now - startAt;
  const finished = over || (mode === 'flash' && count >= TOTAL_FLASH) || (mode === 'sprint' && elapsed >= SPRINT_MS) || (mode === 'fall' && lives <= 0);

  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [finished]);

  useEffect(() => {
    if (!finished || savedBest.current) return;
    savedBest.current = true;
    up((d) => {
      d.best[bestKey] = Math.max(d.best[bestKey] ?? 0, right);
    });
  }, [finished, right, bestKey, up]);

  const submit = useCallback(
    (value: number | null) => {
      if (flash || finished) return;
      const ok = value !== null && sameAnswer(value, cur.a);
      const ms = Date.now() - (shownAt.current || startAt);
      feedback(ok, p.settings.sound);
      up((d) => {
        const s = d.facts[cur.fact.key] ?? { c: 0, w: 0, ms: 0 };
        d.facts[cur.fact.key] = ok ? { c: s.c + 1, w: s.w, ms: s.c ? Math.round((s.ms * s.c + ms) / (s.c + 1)) : ms } : { ...s, w: s.w + 1 };
        bumpDay(d, { q: 1, c: ok ? 1 : 0 });
        const ch = d.chap.speed ?? { q: 0, c: 0 };
        d.chap.speed = { q: ch.q + 1, c: ch.c + (ok ? 1 : 0) };
      });
      setCount((n) => n + 1);
      if (ok) setRight((n) => n + 1);
      else if (mode === 'fall') setLives((n) => n - 1);
      setFlash({ ok, a: cur.a });
      setTimeout(
        () => {
          setFlash(null);
          setInput('');
          setCur(pickNext(cur.fact.key));
          shownAt.current = Date.now();
        },
        ok ? 350 : 1100,
      );
    },
    [cur, flash, finished, mode, p.settings.sound, pickNext, up, startAt],
  );

  // keyboard support on desktop
  useEffect(() => {
    if (mode === 'fall' || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9.]$/.test(e.key)) setInput((v) => (v.length < 7 ? v + e.key : v));
      else if (e.key === 'Backspace') setInput((v) => v.slice(0, -1));
      else if (e.key === 'Enter') setInput((v) => { if (v) submit(parseFloat(v)); return v; });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, finished, submit]);

  if (finished) {
    const best = Math.max(p.best[bestKey] ?? 0, right);
    return (
      <div className="h-card h-pop mx-auto max-w-md text-center">
        {right >= 10 && right >= best && <Confetti />}
        <p className="h-label">{mode === 'sprint' ? t('60-second sprint', '60 सेकंड स्प्रिंट') : mode === 'fall' ? t('Falling answers', 'गिरते उत्तर') : t('Flash drill', 'फ़्लैश ड्रिल')}</p>
        <div className="my-4 flex justify-center"><Ring value={count ? right / count : 0} size={120} stroke={11}><span className="text-3xl">{right}</span></Ring></div>
        <p className="h-sub">{t(`${right} right out of ${count} · best ${best}`, `${count} में से ${right} सही · सर्वश्रेष्ठ ${best}`)}</p>
        <button className="h-btn mt-4 w-full" onClick={onExit}>{t('Done', 'ठीक है')}</button>
      </div>
    );
  }

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-between">
        <button className="h-btn ghost sm" onClick={() => setOver(true)}>{t('Stop', 'रोकें')}</button>
        <span className="h-chip">✓ {right}</span>
        {mode === 'sprint' && <span className="h-chip" role="timer"><Timer size={14} /> {Math.max(0, Math.ceil((SPRINT_MS - elapsed) / 1000))}s</span>}
        {mode === 'flash' && <span className="h-chip">{count + 1} / {TOTAL_FLASH}</span>}
        {mode === 'fall' && <span className="h-chip" aria-label={`${lives} lives`}>{'♥'.repeat(lives)}{'♡'.repeat(3 - lives)}</span>}
      </div>

      {mode === 'fall' ? (
        <div className="relative h-[26rem] overflow-hidden rounded-3xl border border-[var(--hl)] bg-[var(--hs)]">
          {!flash && (
            <div key={`${cur.fact.key}-${count}`} className="absolute inset-x-0 top-0 grid grid-cols-4 gap-2 px-3" style={{ animation: `h-fall ${FALL_MS}ms linear forwards`, '--fall': '19rem' } as React.CSSProperties} onAnimationEnd={() => submit(null)}>
              {cur.opts.map((o, i) => (
                <button key={o} onClick={() => submit(o)} className="grid h-16 place-items-center rounded-full border border-[var(--hl)] bg-[var(--hs2)] text-base font-extrabold active:scale-95" style={{ marginTop: (i % 2) * 26 }}>
                  {fmtNum(o)}
                </button>
              ))}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 border-t border-[var(--hl)] bg-[var(--hs2)] p-4 text-center">
            <p className="h-math text-4xl font-bold" style={flash ? { color: flash.ok ? 'var(--ok)' : 'var(--bad)' } : undefined}>
              {flash ? `${cur.q.replace('?', fmtNum(flash.a))}` : cur.q}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className={`h-card text-center ${flash && !flash.ok ? 'h-shake' : ''}`} style={flash ? { borderColor: flash.ok ? 'var(--ok)' : 'var(--bad)' } : undefined}>
            <p className="h-math text-5xl font-bold tracking-tight">{cur.q}</p>
            <p className="h-math mt-3 min-h-12 text-4xl font-bold" style={{ color: flash ? (flash.ok ? 'var(--ok)' : 'var(--bad)') : 'var(--acc)' }} aria-live="polite">
              {flash && !flash.ok ? fmtNum(flash.a) : input || <span className="opacity-30">?</span>}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {keys.map((k) => (
              <button key={k} className="grid h-14 place-items-center rounded-2xl bg-[var(--hs)] text-2xl font-bold active:scale-95 active:bg-[var(--hs2)]" onClick={() => setInput((v) => (k === '⌫' ? v.slice(0, -1) : v.length < 7 ? v + k : v))} aria-label={k === '⌫' ? t('Delete', 'मिटाएँ') : k}>
                {k === '⌫' ? <Delete size={22} /> : k}
              </button>
            ))}
          </div>
          <button className="h-btn mt-3 w-full" disabled={!input || !!flash} onClick={() => submit(parseFloat(input))}>{t('Enter', 'दर्ज करें')}</button>
        </>
      )}
    </div>
  );
}
