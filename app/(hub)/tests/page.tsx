'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronRight, ClipboardCheck, Play, Shuffle, Timer } from 'lucide-react';
import { TEST_PACKS, type TestPack } from '@/content/tests-data';
import { fmtClock } from '@/lib/hub/dates';
import { fmtNum } from '@/lib/hub/expr';
import { makeSession } from '@/lib/hub/quiz';
import { newSeed } from '@/lib/hub/rng';
import { useP, useT, useUp } from '@/lib/hub/store';
import { buildPackSession, loadPack, packMode, type PackKind } from '@/lib/hub/tests';
import { QuizRunner } from '@/components/hub/QuizRunner';
import { PageTitle, toast } from '@/components/hub/ui';

type View = { k: 'list' } | { k: 'pack'; id: string } | { k: 'quiz'; back: View };

export default function TestsPage() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const L = hi ? 1 : 0;
  const [view, setView] = useState<View>({ k: 'list' });
  const [practice, setPractice] = useState(false);
  const [rand, setRand] = useState(25);
  const [busy, setBusy] = useState('');
  const live = !!p.quiz && !p.quiz.done && p.quiz.mode.startsWith('pack:');

  const attempts = (prefix: string) => p.mocks.filter((m) => m.mode === prefix || m.mode.startsWith(`${prefix}:`));
  const best = (mode: string) => {
    const r = p.mocks.filter((m) => m.mode === mode);
    return r.length ? Math.max(...r.map((m) => Math.round((Math.max(0, m.marks) / m.outOf) * 100))) : null;
  };

  const start = async (pack: TestPack, kind: PackKind) => {
    const key = packMode(pack.id, kind);
    setBusy(key);
    try {
      const data = await loadPack(pack.id);
      const s = buildPackSession(pack, data, kind, practice, newSeed());
      if (!s) return;
      up((d) => { d.quiz = s; });
      setView({ k: 'quiz', back: { k: 'pack', id: pack.id } });
    } catch {
      toast(t('Could not load this test. Connect to the internet once; after that it also works offline.', 'यह टेस्ट लोड नहीं हुआ। एक बार इंटरनेट से जोड़ें; उसके बाद यह ऑफ़लाइन भी चलेगा।'));
    } finally {
      setBusy('');
    }
  };

  if (view.k === 'quiz') {
    if (!p.quiz) return <button className="h-btn ghost" onClick={() => setView(view.back)}><ArrowLeft size={16} /> {t('Back', 'वापस')}</button>;
    return (
      <QuizRunner
        onExit={() => setView(view.back)}
        onRetryMistakes={() => {
          const s = makeSession('mistakes', { chapters: 'all', n: 15, mistakes: p.mistakes.map((m) => m.q) });
          if (s) up((d) => { d.quiz = s; });
        }}
      />
    );
  }

  const marking = (pk: TestPack) => `+${fmtNum(pk.marks)} / −${fmtNum(pk.neg)}`;

  if (view.k === 'pack') {
    const pk = TEST_PACKS.find((x) => x.id === view.id)!;
    const full = packMode(pk.id, { k: 'full' });
    const modeChip = (on: boolean, label: string, sub: string, set: boolean) => (
      <button className={`h-card-2 flex-1 text-left ${on ? 'outline outline-2 outline-[var(--acc)]' : ''}`} onClick={() => setPractice(set)} aria-pressed={on} data-pack-mode={set ? 'practice' : 'exam'}>
        <span className="block text-sm font-extrabold">{label}</span>
        <span className="h-sub text-xs">{sub}</span>
      </button>
    );
    return (
      <div className="mx-auto max-w-3xl" data-pack={pk.id}>
        <PageTitle title={pk[hi ? 'hi' : 'en']} sub={pk.about[L]} right={<button className="h-btn ghost sm" onClick={() => setView({ k: 'list' })}><ArrowLeft size={16} /> {t('Back', 'वापस')}</button>} />
        <div className="mb-3 flex gap-2">
          {modeChip(!practice, t('Exam mode', 'परीक्षा मोड'), t(`Timer, ${marking(pk)} marks, answers at the end`, `टाइमर, ${marking(pk)} अंक, उत्तर अंत में`), false)}
          {modeChip(practice, t('Practice mode', 'अभ्यास मोड'), t('No timer, answer shown after each question', 'टाइमर नहीं, हर प्रश्न के बाद उत्तर'), true)}
        </div>
        {pk.lang === 'en' && <p className="h-sub mb-3 text-xs">{t('This test is in English only.', 'यह टेस्ट केवल अंग्रेज़ी में है।')}</p>}

        <button className="h-card mb-3 flex w-full items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => void start(pk, { k: 'full' })} disabled={!!busy} data-pack-full>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><Timer size={22} /></div>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">{t(`Full test: ${pk.n} questions`, `पूरा टेस्ट: ${pk.n} प्रश्न`)}</span>
            <span className="h-sub text-xs">{practice ? t('Practice, no timer', 'अभ्यास, टाइमर नहीं') : t(`${Math.round((pk.n * pk.secPerQ) / 60)} minutes · ${marking(pk)}`, `${Math.round((pk.n * pk.secPerQ) / 60)} मिनट · ${marking(pk)}`)}{best(full) !== null ? ` · ${t('best', 'सर्वश्रेष्ठ')} ${best(full)}%` : ''}</span>
          </span>
          {busy === full ? <span className="h-sub text-xs">{t('Loading…', 'लोड हो रहा…')}</span> : <Play size={18} className="h-acc" />}
        </button>

        <div className="h-card mb-4 flex flex-wrap items-center gap-2" data-pack-random>
          <Shuffle size={20} className="h-acc" />
          <span className="mr-auto font-bold">{t('Random mix from all sections', 'सभी खंडों से चुनिंदा प्रश्न')}</span>
          {[25, 50, 100].map((n) => <button key={n} className={`h-chip ${rand === n ? 'on' : ''}`} aria-pressed={rand === n} onClick={() => setRand(n)}>{n}</button>)}
          <button className="h-btn sm" onClick={() => void start(pk, { k: 'random', n: rand })} disabled={!!busy}>{busy.endsWith(':r') ? t('Loading…', 'लोड…') : t('Start', 'शुरू')}</button>
        </div>

        <p className="h-label mb-2">{t('Section-wise tests', 'खंडवार टेस्ट')}</p>
        <div className="grid gap-2 sm:grid-cols-2" data-pack-sections>
          {pk.sections.map((sec, i) => {
            const mode = packMode(pk.id, { k: 'section', sec: i });
            const b = best(mode);
            return (
              <button key={sec.id} className="h-card flex items-center gap-3 py-3 text-left" onClick={() => void start(pk, { k: 'section', sec: i })} disabled={!!busy} data-pack-section={i}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-xs font-extrabold text-[var(--acc)]">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-tight">{hi ? sec.hi : sec.en}</span>
                  <span className="h-sub text-xs">{t(`${sec.n} questions`, `${sec.n} प्रश्न`)}{practice ? '' : ` · ${fmtClock(sec.n * pk.secPerQ * 1000)}`}{b !== null ? ` · ${t('best', 'सर्वश्रेष्ठ')} ${b}%` : ''}</span>
                </span>
                {busy === mode ? <span className="h-sub text-xs">…</span> : <ChevronRight size={18} className="text-[var(--ht2)]" />}
              </button>
            );
          })}
        </div>
        <p className="h-sub mt-4 text-xs">{t('A test downloads once (a few hundred KB) and then works without internet. Every result goes into your progress chart and error notebook.', 'टेस्ट एक बार डाउनलोड होता है (कुछ सौ KB), फिर बिना इंटरनेट के चलता है। हर परिणाम आपके प्रगति चार्ट और गलतियों की कॉपी में जुड़ता है।')}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title={t('Test series', 'टेस्ट सीरीज़')} sub={t('Real exam questions in the TCS iON style: full tests, section tests and random mixes.', 'TCS iON शैली में असली परीक्षा प्रश्न: पूरे टेस्ट, खंडवार टेस्ट और चुनिंदा मिक्स।')} />
      {live && (
        <button className="h-card h-rise mb-3 flex w-full items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => setView({ k: 'quiz', back: { k: 'list' } })} data-pack-resume>
          <Play size={20} className="h-acc" />
          <span className="flex-1"><span className="h-label h-acc block">{t('Continue where you left', 'जहाँ छोड़ा था वहीं से जारी रखें')}</span><span className="font-bold">{p.quiz!.title[L]} · {t('question', 'प्रश्न')} {p.quiz!.i + 1}/{p.quiz!.qs.length}</span></span>
        </button>
      )}
      <div className="grid gap-3" data-pack-list>
        {TEST_PACKS.map((pk) => {
          const tries = attempts(`pack:${pk.id}`);
          return (
            <button key={pk.id} className="h-card flex items-center gap-3 text-left" onClick={() => setView({ k: 'pack', id: pk.id })} data-pack-open={pk.id}>
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc-soft)] text-[var(--acc)]"><ClipboardCheck size={22} /></div>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold leading-tight">{hi ? pk.hi : pk.en}</span>
                <span className="h-sub block text-xs">{t(`${pk.n} questions · ${pk.sections.length} sections · ${marking(pk)}`, `${pk.n} प्रश्न · ${pk.sections.length} खंड · ${marking(pk)}`)} · {pk.lang === 'bi' ? 'EN + हिंदी' : 'English'}</span>
                {tries.length > 0 && <span className="mt-0.5 block text-xs font-semibold h-acc">{t(`${tries.length} attempts · last ${Math.max(0, Math.round((tries[tries.length - 1].marks / tries[tries.length - 1].outOf) * 100))}%`, `${tries.length} प्रयास · पिछला ${Math.max(0, Math.round((tries[tries.length - 1].marks / tries[tries.length - 1].outOf) * 100))}%`)}</span>}
              </span>
              <ChevronRight size={18} className="text-[var(--ht2)]" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
