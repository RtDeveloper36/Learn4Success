'use client';

import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import type { StudyCard } from '@/lib/hub/cards';
import { reviewCard } from '@/lib/hub/srs';
import { bumpDay, useP, useT, useUp } from '@/lib/hub/store';
import { Figure, hasFigure } from './Figure';
import { Fx } from './Fx';

/** Recall first, then reveal. Each answer moves the card through the spaced-revision boxes. */
export function Flashcards({ cards, onExit }: { cards: StudyCard[]; onExit: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [knewCount, setKnew] = useState(0);
  const c = cards[i];
  const L = hi ? 1 : 0;

  if (!c) {
    return (
      <div className="h-card h-pop mx-auto max-w-md text-center">
        <p className="text-4xl">🎯</p>
        <h2 className="mt-2 text-xl font-extrabold">{cards.length ? t('Revision done', 'रिवीज़न पूरा') : t('Nothing to revise right now', 'अभी रिवीज़न के लिए कुछ नहीं')}</h2>
        {cards.length > 0 && <p className="h-sub mt-1">{t(`You knew ${knewCount} of ${cards.length} cards.`, `${cards.length} में से ${knewCount} कार्ड आपको याद थे।`)}</p>}
        <button className="h-btn mt-4 w-full" onClick={onExit}>{t('Finish', 'समाप्त')}</button>
      </div>
    );
  }

  const answer = (knew: boolean) => {
    up((d) => {
      d.f[c.id] = reviewCard(d.f[c.id], knew);
      bumpDay(d, { q: 1, c: knew ? 1 : 0 });
    });
    if (knew) setKnew((n) => n + 1);
    setFlip(false);
    setI((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-between">
        <span className="h-label">{t('Card', 'कार्ड')} {i + 1} / {cards.length}</span>
        <button className="h-btn ghost sm" onClick={onExit}>{t('Exit', 'बाहर')}</button>
      </div>
      <button className="h-card flex min-h-72 w-full flex-col items-center justify-center gap-4 text-center" onClick={() => setFlip((v) => !v)} aria-label={t('Flip card', 'कार्ड पलटें')}>
        <span className="h-label">{c.label[L]}</span>
        {hasFigure(c.fig) && <Figure id={c.fig!} size={130} />}
        <h2 className="text-lg font-extrabold">{c.front[L]}</h2>
        {flip ? (
          <div className="h-pop">
            <p className="text-xl text-[var(--acc)]"><Fx>{c.back[L]}</Fx></p>
            {c.note && <p className="mt-2 text-sm text-[var(--ht2)]">{c.note}</p>}
          </div>
        ) : (
          <p className="h-sub flex items-center gap-2"><RotateCcw size={14} /> {t('Think of the answer, then tap to check', 'पहले उत्तर सोचें, फिर जाँचने के लिए टैप करें')}</p>
        )}
      </button>
      {flip && (
        <div className="h-rise mt-3 grid grid-cols-2 gap-3">
          <button className="h-btn danger" onClick={() => answer(false)}><X size={18} /> {t('Did not know', 'नहीं आता था')}</button>
          <button className="h-btn" onClick={() => answer(true)}><Check size={18} /> {t('Knew it', 'आता था')}</button>
        </div>
      )}
    </div>
  );
}
