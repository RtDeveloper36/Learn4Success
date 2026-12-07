'use client';

import { useEffect, useState } from 'react';
import { BookX, CalendarCheck, CircleHelp, Layers, ListChecks, Puzzle, Shapes, Shuffle, SquareStack, Timer, ToggleLeft } from 'lucide-react';
import { CHAPTERS, FORMULAS, type ChapterId } from '@/content/formulas';
import { newBuilder } from '@/lib/hub/builder';
import { cardById, type StudyCard } from '@/lib/hub/cards';
import { dayKey, fmtClock } from '@/lib/hub/dates';
import { useIntent } from '@/lib/hub/intent';
import { MODE_TITLES, WHYS, makeSession, type ModeId } from '@/lib/hub/quiz';
import { topicName } from '@/lib/hub/names';
import { Fx } from '@/components/hub/Fx';
import { QOpt, QStem } from '@/components/hub/QContent';
import { dueIds } from '@/lib/hub/srs';
import { useP, useT, useUp } from '@/lib/hub/store';
import { Builder } from '@/components/hub/Builder';
import { Flashcards } from '@/components/hub/Flashcards';
import { MatchGame } from '@/components/hub/MatchGame';
import { QuizRunner } from '@/components/hub/QuizRunner';
import { PageTitle, toast } from '@/components/hub/ui';

type View = 'hub' | 'quiz' | 'builder' | 'match' | 'cards' | 'errors';

export default function PracticePage() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [view, setView] = useState<View>(() => {
    const v = useIntent.getState().view;
    return v === 'quiz' || v === 'builder' || v === 'errors' ? v : 'hub';
  });
  const [chapters, setChapters] = useState<ChapterId[]>(() => {
    const c = useIntent.getState().chapter;
    return c ? [c] : [];
  });
  const [n, setN] = useState(10);
  const [level, setLevel] = useState<0 | 1 | 2>(0);
  const [mockN, setMockN] = useState(10);
  const [neg, setNeg] = useState(0.5);
  const [cards, setCards] = useState<StudyCard[]>([]);

  useEffect(() => {
    useIntent.setState({ chapter: null, view: null });
  }, []);

  const sel: ChapterId[] | 'all' = chapters.length ? chapters : 'all';
  const quizLive = !!p.quiz && !p.quiz.done;
  const builderLive = !!p.builder && p.builder.round < p.builder.ids.length;

  const start = (mode: ModeId) => {
    const s = makeSession(mode, { chapters: sel, n: mode === 'mock' ? mockN : n, neg, mistakes: p.mistakes.map((m) => m.q) });
    if (!s) {
      toast(t('No questions for this choice. Pick another chapter.', 'इस चुनाव के लिए प्रश्न नहीं हैं। कोई दूसरा अध्याय चुनें।'));
      return;
    }
    up((d) => { d.quiz = s; });
    setView('quiz');
  };
  const startBuilder = () => {
    const b = newBuilder(level, sel);
    if (!b) {
      toast(t('No formulas to build in this chapter. Pick another.', 'इस अध्याय में बनाने लायक सूत्र नहीं हैं। दूसरा चुनें।'));
      return;
    }
    up((d) => { d.builder = b; });
    setView('builder');
  };
  const startCards = () => {
    const due = dueIds(p);
    const learning = FORMULAS.filter((f) => p.f[f.id]?.st === 'learn' && !due.includes(f.id)).map((f) => f.id);
    const fresh = FORMULAS.filter((f) => !p.f[f.id]?.box && (sel === 'all' || sel.includes(f.ch))).map((f) => f.id);
    const ids = [...due, ...learning, ...fresh].slice(0, 12);
    setCards(ids.map(cardById).filter((c): c is StudyCard => !!c));
    setView('cards');
  };

  if (view === 'quiz' && p.quiz) return <QuizRunner onExit={() => setView('hub')} onRetryMistakes={() => start('mistakes')} />;
  if (view === 'builder' && p.builder) return <Builder onExit={() => setView('hub')} onAgain={startBuilder} />;
  if (view === 'match') return <MatchGame chapters={sel} onExit={() => setView('hub')} />;
  if (view === 'cards') return <Flashcards cards={cards} onExit={() => setView('hub')} />;
  if (view === 'errors') {
    const byWhy = WHYS.map((w) => ({ w, n: p.mistakes.filter((m) => m.why === w.id).length }));
    const untagged = p.mistakes.filter((m) => !m.why).length;
    const topics = new Map<string, number>();
    p.mistakes.forEach((m) => topics.set(m.q.ch, (topics.get(m.q.ch) ?? 0) + 1));
    const top = [...topics.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = Math.max(1, ...byWhy.map((x) => x.n));
    const big = [...byWhy].sort((a, b) => b.n - a.n)[0];
    const advice: Record<string, [string, string]> = {
      concept: ['Most of your mistakes are things you did not know. Revise the topic first, then practise.', 'आपकी ज़्यादातर गलतियाँ उन चीज़ों की हैं जो पता नहीं थीं। पहले टॉपिक दोहराएँ, फिर अभ्यास करें।'],
      calc: ['Most of your mistakes are calculation slips. Do 10 minutes of speed maths daily and write each step.', 'आपकी ज़्यादातर गलतियाँ गणना की चूक हैं। रोज़ 10 मिनट स्पीड मैथ्स करें और हर चरण लिखें।'],
      misread: ['You often misread the question. Read the last line twice and underline what is asked.', 'आप अक्सर प्रश्न गलत पढ़ते हैं। आखिरी पंक्ति दो बार पढ़ें और जो पूछा है उसे रेखांकित करें।'],
      guess: ['Many of your mistakes are guesses. With negative marking, skip when you cannot remove two options.', 'आपकी कई गलतियाँ अंदाज़े से हुईं। नेगेटिव मार्किंग में, दो विकल्प न हटा पाएँ तो प्रश्न छोड़ दें।'],
      time: ['Time is your main problem. Do the easy questions first and come back to the long ones.', 'समय आपकी मुख्य समस्या है। पहले आसान प्रश्न करें, फिर लंबे प्रश्नों पर लौटें।'],
    };
    return (
      <div className="mx-auto max-w-2xl" data-errors>
        <PageTitle title={t('Error notebook', 'गलतियों की कॉपी')} sub={t(`${p.mistakes.length} questions. A question leaves after you answer it correctly on two different days.`, `${p.mistakes.length} प्रश्न। दो अलग दिनों में सही उत्तर देने पर प्रश्न यहाँ से हट जाता है।`)} right={<button className="h-btn ghost sm" onClick={() => setView('hub')}>{t('Back', 'वापस')}</button>} />
        <button className="h-btn mb-3 w-full" onClick={() => start('mistakes')} data-error-revise>{t('15-minute error revision', '15 मिनट गलती रिवीज़न')}</button>
        <div className="h-card mb-3">
          <p className="mb-2 font-extrabold">{t('Why my answers go wrong', 'मेरे उत्तर क्यों गलत होते हैं')}</p>
          <div className="grid gap-2">
            {byWhy.map(({ w, n: k }) => (
              <div key={w.id} className="flex items-center gap-2 text-sm"><span className="w-36 shrink-0 font-semibold">{hi ? w.hi : w.en}</span><span className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--hs2)]"><span className="block h-full rounded-full bg-[var(--bad)]" style={{ width: `${(k / max) * 100}%` }} /></span><span className="w-6 text-right font-bold">{k}</span></div>
            ))}
          </div>
          {untagged > 0 && <p className="h-sub mt-2 text-xs">{t(`${untagged} mistakes have no reason yet. Tap a reason below.`, `${untagged} गलतियों का कारण अभी नहीं चुना। नीचे कारण चुनें।`)}</p>}
          {big.n >= 3 && <p className="mt-3 rounded-xl bg-[var(--acc-soft)] p-3 text-sm font-semibold">{advice[big.w.id][hi ? 1 : 0]}</p>}
          {top.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{top.map(([ch, k]) => <span key={ch} className="h-chip" style={{ color: 'var(--bad)' }}>{topicName(ch, hi)} · {k}</span>)}</div>}
        </div>
        <div className="grid gap-2">
          {p.mistakes.slice(0, 40).map((m, i) => (
            <div key={i} className="h-card text-sm">
              <div className="font-bold"><QStem q={m.q} hi={hi} /></div>
              {m.q.expr && <p className="mt-1 text-[var(--acc)]"><Fx>{m.q.expr}</Fx></p>}
              {!m.q.optVis && m.q.ans >= 0 && <p className="mt-1" style={{ color: 'var(--ok)' }}>{t('Answer', 'उत्तर')}: <QOpt q={m.q} k={m.q.ans} hi={hi} /></p>}
              <p className="mt-1 text-[var(--ht2)]"><Fx>{hi ? m.q.exHi : m.q.exEn}</Fx></p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {WHYS.map((w) => <button key={w.id} className={`h-chip ${m.why === w.id ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 9px', fontSize: '0.72rem' }} aria-pressed={m.why === w.id} onClick={() => up((d) => { d.mistakes[i].why = w.id; })}>{hi ? w.hi : w.en}</button>)}
              </div>
              <p className="h-sub mt-1.5 text-xs">{m.d ?? ''}{m.streak > 0 ? ` · ${t('1 of 2 correct retries done', '2 में से 1 सही प्रयास हो गया')}` : ''}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const dailyDone = p.daily[dayKey()] !== undefined;
  const modes: { id: ModeId; icon: React.ReactNode; sub: [string, string] }[] = [
    { id: 'solver', icon: <Shapes size={20} />, sub: ['Find area, volume and more from given values', 'दिए गए मानों से क्षेत्रफल, आयतन आदि निकालें'] },
    { id: 'missing', icon: <CircleHelp size={20} />, sub: ['One piece of the formula is hidden', 'सूत्र का एक भाग छिपा है'] },
    { id: 'rightwrong', icon: <ToggleLeft size={20} />, sub: ['Spot the formula with a small error', 'छोटी गलती वाला सूत्र पहचानें'] },
    { id: 'pick', icon: <ListChecks size={20} />, sub: ['Choose the right formula or trig value', 'सही सूत्र या त्रिकोणमितीय मान चुनें'] },
    { id: 'mixed', icon: <Shuffle size={20} />, sub: ['A mix of every question type', 'हर तरह के प्रश्नों का मिश्रण'] },
  ];

  return (
    <div>
      <PageTitle title={t('Practice', 'अभ्यास')} sub={t('Visual quizzes and games. Your place is saved after every tap.', 'विज़ुअल क्विज़ और खेल। हर टैप के बाद आपकी जगह सेव होती है।')} />

      {quizLive && (
        <div className="h-card h-rise mb-3" style={{ borderColor: 'var(--acc)' }} data-resume="quiz">
          <p className="h-label h-acc">{t('Continue where you left', 'जहाँ छोड़ा था वहीं से जारी रखें')}</p>
          <p className="mt-1 font-bold">
            {p.quiz!.title[hi ? 1 : 0]}: {t(`you were on question ${p.quiz!.i + 1} of ${p.quiz!.qs.length}`, `आप प्रश्न ${p.quiz!.i + 1} / ${p.quiz!.qs.length} पर थे`)}
            {p.quiz!.limit > 0 && `, ${fmtClock(p.quiz!.limit * 1000 - p.quiz!.elapsed)} ${t('left', 'बाकी')}`}
          </p>
          <div className="mt-3 flex gap-2">
            <button className="h-btn flex-1" onClick={() => setView('quiz')}>{t('Resume', 'जारी रखें')}</button>
            <button className="h-btn ghost" onClick={() => up((d) => { d.quiz = null; })}>{t('Start again', 'नया शुरू करें')}</button>
          </div>
        </div>
      )}
      {builderLive && (
        <div className="h-card h-rise mb-3" style={{ borderColor: 'var(--acc)' }} data-resume="builder">
          <p className="h-label h-acc">{t('Formula Builder in progress', 'फ़ॉर्मूला बिल्डर जारी है')}</p>
          <p className="mt-1 font-bold">{t(`Round ${p.builder!.round + 1} of ${p.builder!.ids.length}, ${p.builder!.placed.length} pieces placed`, `राउंड ${p.builder!.round + 1} / ${p.builder!.ids.length}, ${p.builder!.placed.length} टुकड़े लगे हैं`)}</p>
          <div className="mt-3 flex gap-2">
            <button className="h-btn flex-1" onClick={() => setView('builder')}>{t('Resume', 'जारी रखें')}</button>
            <button className="h-btn ghost" onClick={() => up((d) => { d.builder = null; })}>{t('Discard', 'हटाएँ')}</button>
          </div>
        </div>
      )}

      <p className="h-label mb-2">{t('Chapters', 'अध्याय')}</p>
      <div className="h-scroll mb-4 flex gap-2">
        <button className={`h-chip ${chapters.length === 0 ? 'on' : ''}`} onClick={() => setChapters([])} aria-pressed={chapters.length === 0}>{t('All', 'सभी')}</button>
        {CHAPTERS.filter((c) => FORMULAS.some((f) => f.ch === c.id && f.parts)).map((c) => {
          const on = chapters.includes(c.id);
          return <button key={c.id} className={`h-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setChapters((x) => (on ? x.filter((y) => y !== c.id) : [...x, c.id]))}>{hi ? c.hi : c.en}</button>;
        })}
      </div>

      {/* Formula Builder */}
      <div className="h-card mb-3">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><Puzzle size={24} /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold">{t('Formula Builder', 'फ़ॉर्मूला बिल्डर')}</h2>
            <p className="h-sub">{t('Broken formula pieces float on the screen. Tap them in the right order.', 'सूत्र के टूटे टुकड़े स्क्रीन पर तैरते हैं। उन्हें सही क्रम में टैप करें।')}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[t('Easy', 'आसान'), t('Medium', 'मध्यम'), t('Hard', 'कठिन')].map((l, i) => (
            <button key={i} className={`h-chip ${level === i ? 'on' : ''}`} onClick={() => setLevel(i as 0 | 1 | 2)} aria-pressed={level === i}>{l}</button>
          ))}
          <span className="flex-1" />
          <button className="h-btn" onClick={startBuilder} data-start="builder">{t('Play', 'खेलें')}</button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button className="h-card flex items-center gap-3 text-left" onClick={() => start('daily')} disabled={dailyDone} style={dailyDone ? { opacity: 0.6 } : undefined}>
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-[var(--acc)]"><CalendarCheck size={20} /></div>
          <span><span className="block font-bold">{MODE_TITLES.daily[hi ? 1 : 0]}</span><span className="h-sub text-xs">{dailyDone ? t(`Done today: ${p.daily[dayKey()]}/5`, `आज पूरा: ${p.daily[dayKey()]}/5`) : t('5 mixed questions, new every day', '5 मिश्रित प्रश्न, हर दिन नए')}</span></span>
        </button>
        <button className="h-card flex items-center gap-3 text-left" onClick={() => setView('match')}>
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-[var(--acc)]"><SquareStack size={20} /></div>
          <span><span className="block font-bold">{t('Match the pairs', 'जोड़े मिलाएँ')}</span><span className="h-sub text-xs">{t('Join each name with its formula', 'हर नाम को उसके सूत्र से जोड़ें')}</span></span>
        </button>
        <button className="h-card flex items-center gap-3 text-left" onClick={startCards}>
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-[var(--acc)]"><Layers size={20} /></div>
          <span><span className="block font-bold">{t('Flashcard revision', 'फ़्लैशकार्ड रिवीज़न')}</span><span className="h-sub text-xs">{t(`${dueIds(p).length} due today · spaced revision`, `आज ${dueIds(p).length} बाकी · अंतराल रिवीज़न`)}</span></span>
        </button>
        <button className="h-card flex items-center gap-3 text-left" onClick={() => setView('errors')} disabled={p.mistakes.length === 0} style={p.mistakes.length === 0 ? { opacity: 0.6 } : undefined} data-open-errors>
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: 'var(--bad-soft)', color: 'var(--bad)' }}><BookX size={20} /></div>
          <span><span className="block font-bold">{t('Error notebook', 'गलतियों की कॉपी')}</span><span className="h-sub text-xs">{p.mistakes.length === 0 ? t('No mistakes saved yet', 'अभी कोई गलती सेव नहीं') : t(`${p.mistakes.length} questions to retry`, `${p.mistakes.length} प्रश्न दोहराने हैं`)}</span></span>
        </button>
      </div>

      <div className="mb-2 mt-5 flex items-center justify-between">
        <p className="h-label">{t('Quiz modes', 'क्विज़ मोड')}</p>
        <div className="flex gap-1.5">
          {[5, 10, 15, 20].map((k) => <button key={k} className={`h-chip ${n === k ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setN(k)} aria-pressed={n === k} aria-label={`${k} ${t('questions', 'प्रश्न')}`}>{k}</button>)}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {modes.map((m) => (
          <button key={m.id} className="h-card flex items-center gap-3 text-left" onClick={() => start(m.id)} data-mode={m.id}>
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-[var(--acc)]">{m.icon}</div>
            <span><span className="block font-bold">{MODE_TITLES[m.id][hi ? 1 : 0]}</span><span className="h-sub text-xs">{m.sub[hi ? 1 : 0]}</span></span>
          </button>
        ))}
      </div>

      <div className="h-card mt-5">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-[var(--acc)]"><Timer size={20} /></div>
          <div><h2 className="font-extrabold">{MODE_TITLES.mock[hi ? 1 : 0]}</h2><p className="h-sub text-xs">{t('Timed, with question palette and mark for review. 2 marks per question.', 'समयबद्ध, प्रश्न पैलेट और रिव्यू मार्क के साथ। हर प्रश्न 2 अंक।')}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[10, 25].map((k) => <button key={k} className={`h-chip ${mockN === k ? 'on' : ''}`} onClick={() => setMockN(k)} aria-pressed={mockN === k}>{k} {t('questions', 'प्रश्न')} · {Math.round((k * 48) / 60)} {t('min', 'मिनट')}</button>)}
          {[0, 0.25, 0.5].map((k) => <button key={k} className={`h-chip ${neg === k ? 'on' : ''}`} onClick={() => setNeg(k)} aria-pressed={neg === k}>{k === 0 ? t('No negative', 'नेगेटिव नहीं') : `−${k}`}</button>)}
          <span className="flex-1" />
          <button className="h-btn" onClick={() => start('mock')} data-mode="mock">{t('Start test', 'टेस्ट शुरू करें')}</button>
        </div>
      </div>
    </div>
  );
}
