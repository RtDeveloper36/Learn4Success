'use client';

import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { OrderSet, PairSet } from '@/content/sets';
import { makeRng, newSeed, shuffle } from '@/lib/hub/rng';
import { feedback } from '@/lib/hub/sound';
import { recordAnswer, useP, useT, useUp } from '@/lib/hub/store';
import { Confetti, Ring } from './ui';

/* ───────────────────────── Match the pairs ───────────────────────── */
export function PairMatch({ set, onExit }: { set: PairSet; onExit: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [seed, setSeed] = useState(() => newSeed());
  const { left, right } = useMemo(() => {
    const rng = makeRng(seed);
    const picked: PairSet['items'] = [];
    for (const it of shuffle(rng, set.items)) {
      if (picked.length >= 5) break;
      if (!picked.some((o) => o.a === it.a || o.b === it.b)) picked.push(it);
    }
    return { left: picked, right: shuffle(rng, picked) };
  }, [seed, set]);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const finished = left.length > 0 && done.length === left.length;

  const tryMatch = (a: string) => {
    if (!sel || done.includes(a)) return;
    const ok = sel === a;
    feedback(ok, p.settings.sound);
    up((d) => recordAnswer(d, set.subj[0], ok));
    if (ok) {
      setDone((x) => [...x, a]);
      setSel(null);
    } else {
      setMisses((n) => n + 1);
      setBad(a);
      setTimeout(() => setBad(null), 500);
    }
  };
  const box = (state: 'ok' | 'sel' | 'bad' | '') =>
    state === 'ok' ? { borderColor: 'var(--ok)', background: 'var(--ok-soft)', color: 'var(--ok)' } : state === 'sel' ? { borderColor: 'var(--acc)', background: 'var(--acc-soft)' } : state === 'bad' ? { borderColor: 'var(--bad)', background: 'var(--bad-soft)' } : { borderColor: 'var(--hl)' };

  return (
    <div className="mx-auto max-w-3xl">
      {finished && misses === 0 && <Confetti />}
      <div className="mb-3 flex items-center justify-between">
        <button className="h-btn ghost sm" onClick={onExit}>{t('Exit', 'बाहर')}</button>
        <span className="h-chip">{done.length} / {left.length} · {t('Misses', 'चूक')} {misses}</span>
      </div>
      <p className="h-sub mb-3">{t('Tap an item on the left, then its match on the right.', 'बाईं ओर एक पर टैप करें, फिर दाईं ओर उसका जोड़ा चुनें।')}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid content-start gap-2.5">
          {left.map((it) => (
            <button key={it.a} disabled={done.includes(it.a)} onClick={() => setSel(it.a)} aria-pressed={sel === it.a} className="min-h-16 rounded-2xl border-2 bg-[var(--hs)] px-3 py-2 text-left text-sm font-bold leading-snug" style={box(done.includes(it.a) ? 'ok' : sel === it.a ? 'sel' : '')}>
              {hi ? it.aHi : it.a}
            </button>
          ))}
        </div>
        <div className="grid content-start gap-2.5">
          {right.map((it) => (
            <button key={it.a} disabled={done.includes(it.a)} onClick={() => tryMatch(it.a)} className={`min-h-16 rounded-2xl border-2 bg-[var(--hs)] px-3 py-2 text-left text-sm font-semibold leading-snug ${bad === it.a ? 'h-shake' : ''}`} style={box(done.includes(it.a) ? 'ok' : bad === it.a ? 'bad' : '')}>
              {hi ? it.bHi : it.b}
            </button>
          ))}
        </div>
      </div>
      {finished && (
        <div className="h-card h-pop mt-4 text-center">
          <p className="text-lg font-extrabold">{misses === 0 ? t('Perfect match!', 'एकदम सही!') : t('All matched', 'सभी मिल गए')}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="h-btn" onClick={() => { setSeed(newSeed()); setDone([]); setMisses(0); setSel(null); }}>{t('New set', 'नया सेट')}</button>
            <button className="h-btn ghost" onClick={onExit}>{t('Done', 'ठीक है')}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Put in order ───────────────────────── */
export function OrderGame({ set, onExit }: { set: OrderSet; onExit: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [seed, setSeed] = useState(() => newSeed());
  // up to 6 items of the list, kept in their true relative order
  const { correct, pieces } = useMemo(() => {
    const rng = makeRng(seed);
    const idx = shuffle(rng, set.items.map((_, i) => i)).slice(0, Math.min(6, set.items.length)).sort((a, b) => a - b);
    return { correct: idx, pieces: shuffle(rng, idx) };
  }, [seed, set]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const free = pieces.filter((i) => !placed.includes(i));
  const full = placed.length === correct.length;
  const allRight = checked && placed.every((v, k) => v === correct[k]);

  const check = () => {
    const ok = placed.every((v, k) => v === correct[k]);
    feedback(ok, p.settings.sound);
    up((d) => recordAnswer(d, set.subj[0], ok));
    setChecked(true);
  };
  const again = () => {
    setSeed(newSeed());
    setPlaced([]);
    setChecked(false);
  };

  return (
    <div className="mx-auto max-w-2xl">
      {allRight && <Confetti />}
      <div className="mb-3 flex items-center justify-between">
        <button className="h-btn ghost sm" onClick={onExit}>{t('Exit', 'बाहर')}</button>
        <span className="h-chip">{placed.length} / {correct.length}</span>
      </div>
      <div className="h-card">
        <p className="h-label">{t('Put in the correct order', 'सही क्रम में लगाइए')}</p>
        <h2 className="mt-1 text-lg font-extrabold leading-snug">{hi ? set.hi : set.en}</h2>
        <ol className="mt-4 grid gap-2">
          {correct.map((_, k) => {
            const v = placed[k];
            const ok = checked && v === correct[k];
            const item = v !== undefined ? set.items[v] : null;
            return (
              <li key={k}>
                <button onClick={() => !checked && item && setPlaced((x) => x.filter((_, j) => j !== k))} disabled={!item || checked} className={`flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-3 text-left text-sm font-semibold ${item ? 'h-pop' : 'border-dashed'} ${checked && !ok ? 'h-shake' : ''}`} style={ok ? { borderColor: 'var(--ok)', background: 'var(--ok-soft)' } : checked ? { borderColor: 'var(--bad)', background: 'var(--bad-soft)' } : item ? { borderColor: 'var(--acc)', background: 'var(--acc-soft)' } : { borderColor: 'var(--hl)' }}>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--hs2)] text-xs font-extrabold">{k + 1}</span>
                  <span className="flex-1">{item ? (hi ? item.hi : item.en) : ''}</span>
                  {checked && (ok ? <Check size={16} style={{ color: 'var(--ok)' }} /> : <X size={16} style={{ color: 'var(--bad)' }} />)}
                </button>
              </li>
            );
          })}
        </ol>

        {!checked && (
          <div className="mt-4 flex flex-wrap justify-center gap-2.5 rounded-2xl bg-[var(--hs2)] p-4">
            {free.map((i, k) => (
              <button key={i} onClick={() => !full && setPlaced((x) => [...x, i])} className="h-drift min-h-11 rounded-xl border border-[var(--hl)] bg-[var(--hs)] px-3 py-2 text-sm font-bold shadow-lg active:scale-95" style={{ '--dx': `${5 + (k % 3) * 2}px`, '--dy': `${5 - (k % 2) * 2}px`, '--dur': `${7 + (k % 4)}s`, animationDelay: `${-k}s` } as React.CSSProperties}>
                {hi ? set.items[i].hi : set.items[i].en}
              </button>
            ))}
            {free.length === 0 && <p className="h-sub">{t('All placed', 'सभी लग गए')}</p>}
          </div>
        )}

        {checked && (
          <div className="h-rise mt-4 rounded-xl p-3 text-sm" style={{ background: allRight ? 'var(--ok-soft)' : 'var(--bad-soft)' }} role="status">
            <p className="font-extrabold" style={{ color: allRight ? 'var(--ok)' : 'var(--bad)' }}>{allRight ? t('Correct order!', 'क्रम सही है!') : t('Correct order is:', 'सही क्रम यह है:')}</p>
            <ol className="mt-1 list-decimal pl-5">
              {correct.map((i) => <li key={i}>{hi ? set.items[i].hi : set.items[i].en}{set.items[i].note ? <span className="text-[var(--ht2)]"> · {set.items[i].note}</span> : null}</li>)}
            </ol>
          </div>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        {!checked ? (
          <>
            <button className="h-btn ghost" onClick={() => setPlaced([])} disabled={!placed.length}>{t('Clear', 'साफ़ करें')}</button>
            <button className="h-btn flex-1" onClick={check} disabled={!full}>{t('Check', 'जाँचें')}</button>
          </>
        ) : (
          <>
            <button className="h-btn flex-1" onClick={again}>{t('Try another', 'एक और')}</button>
            <button className="h-btn ghost" onClick={onExit}>{t('Done', 'ठीक है')}</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Memory walk ───────────────────────── */
const STOPS: [string, string, string][] = [
  ['🚪', 'Library gate', 'लाइब्रेरी का गेट'],
  ['🧾', 'Reception desk', 'रिसेप्शन डेस्क'],
  ['👟', 'Shoe rack', 'जूता रैक'],
  ['🚰', 'Water cooler', 'वॉटर कूलर'],
  ['📚', 'Bookshelf', 'किताबों की अलमारी'],
  ['🪑', 'Your seat', 'आपकी सीट'],
  ['💡', 'Desk lamp', 'डेस्क लैंप'],
  ['🔌', 'Charging point', 'चार्जिंग पॉइंट'],
  ['🪟', 'Window', 'खिड़की'],
  ['❄️', 'Air conditioner', 'एयर कंडीशनर'],
  ['🕐', 'Wall clock', 'दीवार घड़ी'],
  ['📋', 'Notice board', 'सूचना पट'],
];

/** Method of loci: place each item at a stop on a walk through the library, then walk again from memory. */
export function MemoryWalk({ set, onExit }: { set: OrderSet; onExit: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const items = set.items.slice(0, STOPS.length);
  const [phase, setPhase] = useState<'learn' | 'recall' | 'done'>('learn');
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [seed] = useState(() => newSeed());
  const options = useMemo(() => {
    const rng = makeRng(seed + i);
    const others = shuffle(rng, items.map((_, k) => k).filter((k) => k !== i)).slice(0, 3);
    return shuffle(rng, [i, ...others]);
  }, [seed, i, items]);
  const stop = STOPS[i];
  const name = (k: number) => (hi ? items[k].hi : items[k].en);

  if (phase === 'done') {
    return (
      <div className="h-card h-pop mx-auto max-w-md text-center">
        {right === items.length && <Confetti />}
        <p className="h-label">{t('Memory walk', 'मेमोरी वॉक')}</p>
        <div className="my-4 flex justify-center"><Ring value={right / items.length} size={120} stroke={11}><span className="text-2xl">{right}/{items.length}</span></Ring></div>
        <p className="h-sub">{t('Walk the same route in your mind tomorrow to keep it fresh.', 'इसे याद रखने के लिए कल फिर मन में यही रास्ता चलें।')}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="h-btn" onClick={() => { setPhase('learn'); setI(0); setRight(0); }}>{t('Walk again', 'फिर चलें')}</button>
          <button className="h-btn ghost" onClick={onExit}>{t('Done', 'ठीक है')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-between">
        <button className="h-btn ghost sm" onClick={onExit}>{t('Exit', 'बाहर')}</button>
        <span className="h-chip">{phase === 'learn' ? t('Step 1: place', 'चरण 1: रखें') : t('Step 2: recall', 'चरण 2: याद करें')} · {i + 1} / {items.length}</span>
      </div>
      <div className="mb-3 flex gap-1">
        {items.map((_, k) => <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: k < i ? 'var(--acc)' : k === i ? 'var(--ht)' : 'var(--hs2)' }} />)}
      </div>
      <div key={`${phase}-${i}`} className="h-card h-rise text-center">
        <p className="text-6xl" aria-hidden>{stop[0]}</p>
        <p className="h-label mt-2">{t('Stop', 'पड़ाव')} {i + 1}: {hi ? stop[2] : stop[1]}</p>
        {phase === 'learn' ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold text-[var(--acc)]">{name(i)}</h2>
            {items[i].note && <p className="h-sub mt-1">{items[i].note}</p>}
            <p className="mt-3 text-sm leading-relaxed text-[var(--ht2)]">
              {t(`Close your eyes for a moment and picture "${name(i)}" at the ${stop[1].toLowerCase()}. Make the picture big and funny.`, `एक पल आँखें बंद करें और "${name(i)}" को ${stop[2]} पर देखें। चित्र को बड़ा और मज़ेदार बनाएँ।`)}
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm font-semibold">{t('What did you place here?', 'आपने यहाँ क्या रखा था?')}</p>
            <div className="mt-3 grid gap-2">
              {options.map((k) => {
                const show = picked !== null;
                const style = show && k === i ? { borderColor: 'var(--ok)', background: 'var(--ok-soft)', color: 'var(--ok)' } : show && k === picked ? { borderColor: 'var(--bad)', background: 'var(--bad-soft)', color: 'var(--bad)' } : { borderColor: 'var(--hl)' };
                return (
                  <button
                    key={k}
                    disabled={show}
                    className="min-h-12 rounded-xl border-2 bg-[var(--hs2)] px-3 text-sm font-bold"
                    style={style}
                    onClick={() => {
                      const ok = k === i;
                      setPicked(k);
                      feedback(ok, p.settings.sound);
                      up((d) => recordAnswer(d, set.subj[0], ok));
                      if (ok) setRight((n) => n + 1);
                      setTimeout(() => {
                        setPicked(null);
                        if (i + 1 < items.length) setI(i + 1);
                        else setPhase('done');
                      }, ok ? 500 : 1200);
                    }}
                  >
                    {name(k)}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
      {phase === 'learn' && (
        <button className="h-btn mt-4 w-full" onClick={() => { if (i + 1 < items.length) setI(i + 1); else { setPhase('recall'); setI(0); } }}>
          {i + 1 < items.length ? t('Next stop', 'अगला पड़ाव') : t('Now walk from memory', 'अब याद से चलें')}
        </button>
      )}
    </div>
  );
}
