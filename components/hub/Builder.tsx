'use client';

import { useEffect } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { FORMULA_BY_ID } from '@/content/formulas';
import { ROUND_SECONDS, checkBuilder, nextBuilderRound } from '@/lib/hub/builder';
import { fmtClock } from '@/lib/hub/dates';
import { exprOf } from '@/lib/hub/questions';
import { feedback } from '@/lib/hub/sound';
import { useHub, useP, useT, useUp } from '@/lib/hub/store';
import { Figure, hasFigure } from './Figure';
import { Fx } from './Fx';
import { Confetti, Ring } from './ui';

/**
 * Formula Builder: the formula is broken into pieces that float around the screen.
 * The student taps them in order; "Check" marks each slot right or wrong.
 */
export function Builder({ onExit, onAgain }: { onExit: () => void; onAgain: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const b = p.builder;
  const finished = !!b && b.round >= b.ids.length;
  const timed = !!b && b.level === 2 && !finished && b.verdict === null;

  useEffect(() => {
    if (!timed) return;
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      up((d) => {
        const z = d.builder;
        if (!z || z.verdict !== null) return;
        z.elapsed += 1000;
        if (z.elapsed >= ROUND_SECONDS * 1000) checkBuilder(d);
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timed, up]);

  if (!b) return null;

  if (finished) {
    const right = b.results.filter(Boolean).length;
    return (
      <div className="h-card h-pop mx-auto max-w-md text-center">
        {right === b.ids.length && <Confetti />}
        <p className="h-label">{t('Formula Builder', 'फ़ॉर्मूला बिल्डर')}</p>
        <div className="my-4 flex justify-center"><Ring value={right / b.ids.length} size={120} stroke={11}><span className="text-2xl">{right}/{b.ids.length}</span></Ring></div>
        <div className="mb-4 flex justify-center gap-1.5">
          {b.results.map((r, i) => <span key={i} className="grid h-7 w-7 place-items-center rounded-full" style={{ background: r ? 'var(--ok-soft)' : 'var(--bad-soft)', color: r ? 'var(--ok)' : 'var(--bad)' }}>{r ? <Check size={14} /> : <X size={14} />}</span>)}
        </div>
        <div className="grid gap-2">
          <button className="h-btn" onClick={onAgain}>{t('Play again', 'फिर खेलें')}</button>
          <button className="h-btn ghost" onClick={() => { up((d) => { d.builder = null; }); onExit(); }}>{t('Done', 'ठीक है')}</button>
        </div>
      </div>
    );
  }

  const f = FORMULA_BY_ID[b.ids[b.round]];
  const slots = f.parts!.length;
  const full = b.placed.length === slots;
  const checked = b.verdict !== null;
  const free = b.pieces.map((_, i) => i).filter((i) => !b.placed.includes(i));
  const cols = b.pieces.length > 8 ? 4 : 3;
  const speed = [9, 6.5, 4.5][b.level];
  const drift = [7, 11, 16][b.level];

  const place = (i: number) => {
    if (checked || full) return;
    up((d) => { d.builder!.placed.push(i); });
  };
  const unplace = (slot: number) => {
    if (checked) return;
    up((d) => { d.builder!.placed.splice(slot, 1); });
  };
  const check = () => {
    up((d) => checkBuilder(d));
    feedback(!!currentVerdict(), p.settings.sound);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button className="h-btn ghost sm" onClick={onExit}>{t('Save & exit', 'सेव करके बाहर')}</button>
        <span className="h-chip">{t('Round', 'राउंड')} {b.round + 1} / {b.ids.length}</span>
        {b.level === 2 ? (
          <span className="h-chip" role="timer"><Clock size={14} /> {fmtClock(ROUND_SECONDS * 1000 - b.elapsed)}</span>
        ) : (
          <span className="h-chip">{[t('Easy', 'आसान'), t('Medium', 'मध्यम'), t('Hard', 'कठिन')][b.level]}</span>
        )}
      </div>

      <div className="h-card">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="h-label">{t('Build the formula', 'सूत्र बनाइए')}</p>
            <h2 className="mt-1 text-lg font-extrabold leading-snug">{hi ? f.hi : f.en}</h2>
          </div>
          {hasFigure(f.fig) && <Figure id={f.fig!} size={96} />}
        </div>

        {/* slots */}
        <div className="mt-4 flex flex-wrap items-center gap-2" aria-label={t('Your formula', 'आपका सूत्र')}>
          <span className="text-xl font-bold text-[var(--ht2)]"><Fx>{`${f.lhs} =`}</Fx></span>
          {Array.from({ length: slots }, (_, sIdx) => {
            const pi = b.placed[sIdx];
            const piece = pi !== undefined ? b.pieces[pi] : null;
            const right = checked && piece !== null && (b.verdict || piece === f.parts![sIdx]);
            const wrong = checked && !right;
            return (
              <button
                key={sIdx}
                onClick={() => piece !== null && unplace(sIdx)}
                disabled={piece === null || checked}
                data-slot={sIdx}
                className={`grid min-h-12 min-w-12 place-items-center rounded-xl border-2 px-3 text-lg ${piece === null ? 'border-dashed border-[var(--hl)]' : 'h-pop'} ${wrong ? 'h-shake' : ''}`}
                style={right ? { borderColor: 'var(--ok)', background: 'var(--ok-soft)', color: 'var(--ok)' } : wrong ? { borderColor: 'var(--bad)', background: 'var(--bad-soft)', color: 'var(--bad)' } : piece !== null ? { borderColor: 'var(--acc)', background: 'var(--acc-soft)', color: 'var(--acc)' } : undefined}
                aria-label={piece !== null ? `${t('Slot', 'खाना')} ${sIdx + 1}: ${piece}. ${t('Tap to remove', 'हटाने के लिए टैप करें')}` : `${t('Empty slot', 'खाली खाना')} ${sIdx + 1}`}
              >
                {piece !== null ? <span className="flex items-center gap-1"><Fx>{piece}</Fx>{checked && (right ? <Check size={14} /> : <X size={14} />)}</span> : <span className="text-[var(--ht2)]">{sIdx + 1}</span>}
              </button>
            );
          })}
        </div>

        {/* floating pieces */}
        {!checked && (
          <div className="relative mt-5 overflow-hidden rounded-2xl bg-[var(--hs2)]" style={{ height: Math.ceil(b.pieces.length / cols) * 84 + 24 }}>
            {b.pieces.map((piece, i) => {
              if (!free.includes(i)) return null;
              const col = i % cols;
              const row = Math.floor(i / cols);
              return (
                <div key={i} className="absolute -translate-x-1/2" style={{ left: `${((col + 0.5) / cols) * 100}%`, top: row * 84 + 24 }}>
                  <button
                    onClick={() => place(i)}
                    data-piece={piece}
                    className="h-drift grid min-h-12 min-w-12 place-items-center rounded-xl border border-[var(--hl)] bg-[var(--hs)] px-3.5 text-lg shadow-lg active:scale-95"
                    style={{ '--dx': `${drift + (i % 3) * 3}px`, '--dy': `${drift - (i % 2) * 3}px`, '--dur': `${speed + (i % 4) * 0.7}s`, animationDelay: `${-i * 0.9}s` } as React.CSSProperties}
                  >
                    <Fx>{piece}</Fx>
                  </button>
                </div>
              );
            })}
            {free.length === 0 && <p className="h-sub absolute inset-0 grid place-items-center">{t('All pieces used', 'सभी टुकड़े लग गए')}</p>}
          </div>
        )}

        {checked && (
          <div className="h-rise mt-4 rounded-xl p-3" style={{ background: b.verdict ? 'var(--ok-soft)' : 'var(--bad-soft)' }} role="status">
            <p className="font-extrabold" style={{ color: b.verdict ? 'var(--ok)' : 'var(--bad)' }}>
              {b.verdict ? t('Correct order!', 'क्रम सही है!') : t('Not the right order.', 'क्रम सही नहीं है।')}
            </p>
            <p className="mt-1 text-lg"><Fx>{`${f.lhs} = ${exprOf(f)}`}</Fx></p>
            {f.trick && <p className="mt-1 text-sm text-[var(--ht2)]">{f.trick[hi ? 1 : 0]}</p>}
            {!b.verdict && f.mistake && <p className="mt-1 text-sm text-[var(--ht2)]">{f.mistake[hi ? 1 : 0]}</p>}
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        {!checked ? (
          <>
            <button className="h-btn ghost" onClick={() => up((d) => { d.builder!.placed = []; })} disabled={b.placed.length === 0}>{t('Clear', 'साफ़ करें')}</button>
            <button className="h-btn flex-1" onClick={check} disabled={!full}>{t('Check', 'जाँचें')}</button>
          </>
        ) : (
          <button className="h-btn flex-1" onClick={() => up((d) => nextBuilderRound(d))}>
            {b.round + 1 < b.ids.length ? t('Next formula', 'अगला सूत्र') : t('See result', 'परिणाम देखें')}
          </button>
        )}
      </div>
      <p className="h-sub mt-3 text-center">{t('Tap the floating pieces in the right order. Tap a slot to take a piece back.', 'तैरते टुकड़ों को सही क्रम में टैप करें। टुकड़ा वापस लेने के लिए खाने पर टैप करें।')}</p>
    </div>
  );
}

const currentVerdict = () => useHub.getState().profiles[useHub.getState().activeId]?.builder?.verdict;
