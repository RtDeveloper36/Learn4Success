'use client';

import { useMemo, useState } from 'react';
import type { ChapterId } from '@/content/formulas';
import { builderPool, exprOf } from '@/lib/hub/questions';
import { makeRng, newSeed, shuffle } from '@/lib/hub/rng';
import { feedback } from '@/lib/hub/sound';
import { recordAnswer, useP, useT, useUp } from '@/lib/hub/store';
import { Fx } from './Fx';
import { Confetti } from './ui';

/** Match each name to its formula. */
export function MatchGame({ chapters, onExit }: { chapters: ChapterId[] | 'all'; onExit: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [seed, setSeed] = useState(() => newSeed());
  const { left, right } = useMemo(() => {
    const rng = makeRng(seed);
    const picked: ReturnType<typeof builderPool> = [];
    for (const f of shuffle(rng, builderPool(chapters))) {
      if (picked.length >= 5) break;
      if (!picked.some((o) => exprOf(o) === exprOf(f))) picked.push(f);
    }
    return { left: picked, right: shuffle(rng, picked) };
  }, [seed, chapters]);
  const [selL, setSelL] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const finished = done.length === left.length && left.length > 0;

  const tryMatch = (rid: string) => {
    if (!selL || done.includes(rid)) return;
    const ok = selL === rid;
    feedback(ok, p.settings.sound);
    const f = left.find((x) => x.id === selL)!;
    up((d) => recordAnswer(d, f.ch, ok));
    if (ok) {
      setDone((x) => [...x, rid]);
      setSelL(null);
    } else {
      setMisses((n) => n + 1);
      setBad(rid);
      setTimeout(() => setBad(null), 500);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      {finished && misses === 0 && <Confetti />}
      <div className="mb-3 flex items-center justify-between">
        <button className="h-btn ghost sm" onClick={onExit}>{t('Exit', 'बाहर')}</button>
        <span className="h-chip">{done.length} / {left.length} · {t('Misses', 'चूक')} {misses}</span>
      </div>
      <p className="h-sub mb-3">{t('Tap a name, then tap its formula.', 'पहले नाम पर टैप करें, फिर उसके सूत्र पर।')}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid content-start gap-2.5">
          {left.map((f) => {
            const ok = done.includes(f.id);
            return (
              <button key={f.id} disabled={ok} onClick={() => setSelL(f.id)} aria-pressed={selL === f.id} className="min-h-16 rounded-2xl border-2 bg-[var(--hs)] px-3 py-2 text-left text-sm font-bold leading-snug" style={ok ? { borderColor: 'var(--ok)', background: 'var(--ok-soft)', color: 'var(--ok)' } : selL === f.id ? { borderColor: 'var(--acc)', background: 'var(--acc-soft)' } : { borderColor: 'var(--hl)' }}>
                {hi ? f.hi : f.en}
              </button>
            );
          })}
        </div>
        <div className="grid content-start gap-2.5">
          {right.map((f) => {
            const ok = done.includes(f.id);
            return (
              <button key={f.id} disabled={ok} onClick={() => tryMatch(f.id)} className={`min-h-16 rounded-2xl border-2 bg-[var(--hs)] px-3 py-2 text-center text-base ${bad === f.id ? 'h-shake' : ''}`} style={ok ? { borderColor: 'var(--ok)', background: 'var(--ok-soft)', color: 'var(--ok)' } : bad === f.id ? { borderColor: 'var(--bad)', background: 'var(--bad-soft)' } : { borderColor: 'var(--hl)' }}>
                <Fx>{exprOf(f)}</Fx>
              </button>
            );
          })}
        </div>
      </div>
      {finished && (
        <div className="h-card h-pop mt-4 text-center">
          <p className="text-lg font-extrabold">{misses === 0 ? t('Perfect match!', 'एकदम सही!') : t('All matched', 'सभी मिल गए')}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="h-btn" onClick={() => { setSeed(newSeed()); setDone([]); setMisses(0); setSelL(null); }}>{t('New set', 'नया सेट')}</button>
            <button className="h-btn ghost" onClick={onExit}>{t('Done', 'ठीक है')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
