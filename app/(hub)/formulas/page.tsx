'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, Layers, Printer, Search } from 'lucide-react';
import { CHAPTERS, FORMULAS, type ChapterId } from '@/content/formulas';
import { BRAND } from '@/lib/brand';
import { formulaCard, type StudyCard } from '@/lib/hub/cards';
import { hashStr } from '@/lib/hub/rng';
import { dayKey } from '@/lib/hub/dates';
import { useP, useT } from '@/lib/hub/store';
import { FormulaCard, formulaText } from '@/components/hub/FormulaCard';
import { Flashcards } from '@/components/hub/Flashcards';
import { Empty, PageTitle, Ring } from '@/components/hub/ui';

type Filter = 'all' | 'bm' | 'learn';

export default function FormulasPage() {
  const p = useP();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [ch, setCh] = useState<ChapterId | null>(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [cards, setCards] = useState<StudyCard[] | null>(null);

  const fotd = FORMULAS.filter((f) => f.parts)[hashStr(dayKey()) % FORMULAS.filter((f) => f.parts).length];
  const query = q.trim().toLowerCase();

  const list = useMemo(() => {
    let l = FORMULAS.filter((f) => (query || filter !== 'all' ? true : f.ch === ch));
    if (ch && !query && filter === 'all') l = l.filter((f) => f.ch === ch);
    if (query) l = l.filter((f) => `${f.en} ${f.hi} ${formulaText(f)}`.toLowerCase().includes(query));
    if (filter === 'bm') l = l.filter((f) => p.f[f.id]?.bm);
    if (filter === 'learn') l = l.filter((f) => p.f[f.id]?.st === 'learn');
    return l;
  }, [ch, query, filter, p.f]);

  if (cards) return <Flashcards cards={cards} onExit={() => setCards(null)} />;

  const showList = !!ch || !!query || filter !== 'all';
  const chapter = CHAPTERS.find((c) => c.id === ch);
  const known = FORMULAS.filter((f) => p.f[f.id]?.st === 'know').length;

  return (
    <div>
      <div className="h-print-only mb-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BRAND.seal} alt="" width={70} height={70} style={{ margin: '0 auto' }} />
        <h1 style={{ fontSize: 20, fontWeight: 800 }}>{BRAND.name} · {chapter ? (hi ? chapter.hi : chapter.en) : t('Formula sheet', 'सूत्र शीट')}</h1>
      </div>

      <div className="h-no-print">
        <PageTitle
          title={chapter && !query ? (hi ? chapter.hi : chapter.en) : t('Formula library', 'सूत्र लाइब्रेरी')}
          sub={t(`${FORMULAS.length} formulas and rules · ${known} learned`, `${FORMULAS.length} सूत्र और नियम · ${known} सीखे`)}
          right={
            showList && (
              <button className="h-btn ghost sm" onClick={() => { setCh(null); setQ(''); setFilter('all'); }}>
                <ArrowLeft size={16} /> {t('Chapters', 'अध्याय')}
              </button>
            )
          }
        />
        <label className="relative mb-3 block">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ht2)]" />
          <input className="h-input" style={{ paddingLeft: 42 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search: cone, बेलन, sin 2A …', 'खोजें: cone, बेलन, sin 2A …')} aria-label={t('Search formulas', 'सूत्र खोजें')} />
        </label>
        <div className="h-scroll mb-4 flex gap-2">
          {([['all', 'All', 'सभी'], ['bm', 'Bookmarked', 'बुकमार्क'], ['learn', 'Still learning', 'सीख रहा हूँ']] as [Filter, string, string][]).map(([id, en, h]) => (
            <button key={id} className={`h-chip ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id)} aria-pressed={filter === id}>{t(en, h)}</button>
          ))}
          {showList && list.length > 0 && (
            <>
              <button className="h-chip" onClick={() => setCards(list.map(formulaCard))}><Layers size={15} /> {t('Flashcards', 'फ़्लैशकार्ड')}</button>
              <button className="h-chip" onClick={() => window.print()}><Printer size={15} /> {t('Print / PDF', 'प्रिंट / PDF')}</button>
            </>
          )}
        </div>
      </div>

      {!showList ? (
        <>
          <div className="h-card mb-4" style={{ borderColor: 'var(--acc)' }}>
            <p className="h-label h-acc mb-2">{t('Formula of the day', 'आज का सूत्र')}</p>
            <FormulaOfDay id={fotd.id} />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {CHAPTERS.map((c, i) => {
              const all = FORMULAS.filter((f) => f.ch === c.id);
              const k = all.filter((f) => p.f[f.id]?.st === 'know').length;
              return (
                <button key={c.id} className="h-card h-rise flex items-center gap-3 text-left" style={{ animationDelay: `${i * 30}ms` }} onClick={() => setCh(c.id)}>
                  <Ring value={k / all.length} size={52} stroke={6}><span className="h-math text-base">{c.icon}</span></Ring>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">{hi ? c.hi : c.en}</span>
                    <span className="h-sub text-xs">{k}/{all.length} {t('learned', 'सीखे')}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : list.length === 0 ? (
        <Empty icon={<Search size={24} />} title={t('Nothing found', 'कुछ नहीं मिला')} sub={t('Try another word, or clear the filter.', 'कोई दूसरा शब्द आज़माएँ, या फ़िल्टर हटाएँ।')} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((f) => <FormulaCard key={f.id} f={f} />)}
        </div>
      )}
    </div>
  );
}

function FormulaOfDay({ id }: { id: string }) {
  const f = FORMULAS.find((x) => x.id === id)!;
  return <div className="-m-4 [&>article]:border-0 [&>article]:bg-transparent"><FormulaCard f={f} defaultOpen /></div>;
}
