'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, ClipboardCheck, NotebookText, Footprints, Layers, ListOrdered, Play, Shuffle, SquareStack, Timer, Zap } from 'lucide-react';
import { SET_BY_ID, setsOf, type FactSet, type OrderSet, type PairSet, type SubjectId } from '@/content/sets';
import { fmtNum } from '@/lib/hub/expr';
import { weekKey } from '@/lib/hub/dates';
import { EXAMS, SUBJECTS, buildExamMock, buildWeeklyTest, examOf, subjectOf, subjectShare } from '@/lib/hub/exams';
import { LESSONS, buildLessonDrill } from '@/lib/hub/lessons';
import { WORD_TOPICS, buildWordQuiz } from '@/lib/hub/wordq';
import { useIntent } from '@/lib/hub/intent';
import { customSession } from '@/lib/hub/quiz';
import { REASON_TOPICS, buildReasoningQuiz } from '@/lib/hub/reasoning';
import { newSeed } from '@/lib/hub/rng';
import { buildSetQuiz, cardsOfSet } from '@/lib/hub/setq';
import { useP, useT, useUp } from '@/lib/hub/store';
import type { Question } from '@/lib/hub/types';
import { Flashcards } from '@/components/hub/Flashcards';
import { QuizRunner } from '@/components/hub/QuizRunner';
import { MemoryWalk, OrderGame, PairMatch } from '@/components/hub/SetGames';
import { Modal, PageTitle, Ring, toast } from '@/components/hub/ui';

type View = { k: 'home' } | { k: 'lesson'; id: string } | { k: 'subject'; id: SubjectId } | { k: 'set'; id: string } | { k: 'cards' | 'match' | 'order' | 'walk'; id: string } | { k: 'quiz'; back: View };

export default function SubjectsPage() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const L = hi ? 1 : 0;
  const exam = examOf(p.settings.exam);
  const [view, setView] = useState<View>(() => {
    const s = useIntent.getState().subject;
    return s ? { k: 'subject', id: s } : { k: 'home' };
  });
  const [pick, setPick] = useState(false);
  useEffect(() => {
    useIntent.setState({ subject: null });
  }, []);

  const startQuiz = (mode: string, title: [string, string], qs: Question[], back: View) => {
    const s = customSession(mode, title, qs);
    if (!s) {
      toast(t('No questions here yet.', 'यहाँ अभी प्रश्न नहीं हैं।'));
      return;
    }
    up((d) => { d.quiz = s; });
    setView({ k: 'quiz', back });
  };
  const startMock = (scale: number) => {
    const s = buildExamMock(exam, scale, newSeed());
    if (!s) return;
    up((d) => { d.quiz = s; });
    setView({ k: 'quiz', back: { k: 'home' } });
  };
  const weekly = p.weekly[weekKey()];
  const startWeekly = () => {
    const s = buildWeeklyTest(exam);
    if (!s) return;
    up((d) => { d.quiz = s; });
    setView({ k: 'quiz', back: { k: 'home' } });
  };
  const learned = (set: FactSet) => set.items.filter((_, i) => (p.f[`s:${set.id}:${i}`]?.box ?? 0) >= 1).length;

  /* ───── running views ───── */
  if (view.k === 'quiz') {
    if (!p.quiz) return <button className="h-btn ghost" onClick={() => setView(view.back)}><ArrowLeft size={16} /> {t('Back', 'वापस')}</button>;
    return <QuizRunner onExit={() => setView(view.back)} onRetryMistakes={() => setView(view.back)} />;
  }
  if (view.k === 'cards') return <Flashcards cards={cardsOfSet(SET_BY_ID[view.id])} onExit={() => setView({ k: 'set', id: view.id })} />;
  if (view.k === 'match') return <PairMatch set={SET_BY_ID[view.id] as PairSet} onExit={() => setView({ k: 'set', id: view.id })} />;
  if (view.k === 'order') return <OrderGame set={SET_BY_ID[view.id] as OrderSet} onExit={() => setView({ k: 'set', id: view.id })} />;
  if (view.k === 'walk') return <MemoryWalk set={SET_BY_ID[view.id] as OrderSet} onExit={() => setView({ k: 'set', id: view.id })} />;

  /* ───── one fact set ───── */
  if (view.k === 'set') {
    const set = SET_BY_ID[view.id];
    const back: View = { k: 'subject', id: set.subj[0] };
    const tile = 'h-card flex flex-col items-center gap-1.5 p-3 text-center text-sm font-bold';
    return (
      <div>
        <PageTitle title={hi ? set.hi : set.en} sub={t(`${set.items.length} facts · ${learned(set)} revised`, `${set.items.length} तथ्य · ${learned(set)} दोहराए`)} right={<button className="h-btn ghost sm" onClick={() => setView(back)}><ArrowLeft size={16} /> {t('Back', 'वापस')}</button>} />
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button className={tile} onClick={() => setView({ k: 'cards', id: set.id })} data-game="cards"><Layers size={22} className="h-acc" />{t('Flashcards', 'फ़्लैशकार्ड')}</button>
          {set.kind === 'pairs' ? (
            <button className={tile} onClick={() => setView({ k: 'match', id: set.id })} data-game="match"><SquareStack size={22} className="h-acc" />{t('Match the pairs', 'जोड़े मिलाएँ')}</button>
          ) : (
            <button className={tile} onClick={() => setView({ k: 'order', id: set.id })} data-game="order"><ListOrdered size={22} className="h-acc" />{t('Put in order', 'क्रम में लगाएँ')}</button>
          )}
          <button className={tile} onClick={() => startQuiz('set', [set.en, set.hi], buildSetQuiz([set], 10, newSeed()), view)} data-game="quiz"><Play size={22} className="h-acc" />{t('Quiz', 'क्विज़')}</button>
          {set.kind === 'order' && <button className={tile} onClick={() => setView({ k: 'walk', id: set.id })} data-game="walk"><Footprints size={22} className="h-acc" />{t('Memory walk', 'मेमोरी वॉक')}</button>}
        </div>
        <div className="h-card overflow-x-auto p-0">
          {set.kind === 'pairs' ? (
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-[var(--hl)]"><th className="h-label p-3">{set.left[L]}</th><th className="h-label p-3">{set.right[L]}</th></tr></thead>
              <tbody>
                {set.items.map((o) => <tr key={o.a + o.b} className="border-b border-[var(--hl)] last:border-0"><td className="p-3 font-semibold">{hi ? o.aHi : o.a}</td><td className="p-3 text-[var(--acc)]">{hi ? o.bHi : o.b}</td></tr>)}
              </tbody>
            </table>
          ) : (
            <ol className="grid">
              {set.items.map((o, i) => (
                <li key={o.en} className="flex items-center gap-3 border-b border-[var(--hl)] p-3 text-sm last:border-0">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--acc-soft)] text-xs font-extrabold text-[var(--acc)]">{i + 1}</span>
                  <span className="flex-1 font-semibold">{hi ? o.hi : o.en}</span>
                  {o.note && <span className="h-sub text-xs">{o.note}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    );
  }

  if (view.k === 'lesson') {
    const l = LESSONS.find((x) => x.id === view.id)!;
    const back: View = { k: 'subject', id: 'maths' };
    return (
      <div className="mx-auto max-w-2xl">
        <PageTitle title={l.title[L]} sub={t('Read the steps, then try five questions.', 'चरण पढ़ें, फिर पाँच प्रश्न हल करें।')} right={<button className="h-btn ghost sm" onClick={() => setView(back)}><ArrowLeft size={16} /> {t('Back', 'वापस')}</button>} />
        <ol className="grid gap-2">
          {l.steps.map((st, i) => (
            <li key={i} className="h-card flex items-start gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--acc)] text-sm font-extrabold text-[var(--acc-ink)]">{i + 1}</span><span className="pt-1 font-semibold">{st[L]}</span></li>
          ))}
        </ol>
        <div className="h-card mt-3" style={{ borderColor: 'var(--acc)' }}><p className="h-label h-acc mb-1">{t('Example', 'उदाहरण')}</p><p className="h-math text-base leading-relaxed">{l.example[L]}</p></div>
        <button className="h-btn mt-4 w-full" onClick={() => startQuiz('lesson', l.title, buildLessonDrill(l.id, 5, newSeed()), view)} data-lesson-drill><Play size={18} /> {t('Try 5 questions', '5 प्रश्न हल करें')}</button>
      </div>
    );
  }

  /* ───── one subject ───── */
  if (view.k === 'subject') {
    const sub = subjectOf(view.id)!;
    const sets = setsOf(view.id);
    const stat = p.chap[view.id];
    const header = <PageTitle title={`${sub.emoji} ${hi ? sub.hi : sub.en}`} sub={stat ? t(`Your accuracy: ${Math.round((stat.c / stat.q) * 100)}% in ${stat.q} questions`, `आपकी शुद्धता: ${stat.q} प्रश्नों में ${Math.round((stat.c / stat.q) * 100)}%`) : t('Not practised yet', 'अभी अभ्यास नहीं किया')} right={<button className="h-btn ghost sm" onClick={() => setView({ k: 'home' })}><ArrowLeft size={16} /> {t('Subjects', 'विषय')}</button>} />;

    if (view.id === 'maths') {
      return (
        <div>
          {header}
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/formulas/" className="h-card flex items-center gap-3"><BookOpen size={22} className="h-acc" /><span><span className="block font-bold">{t('Formula library', 'सूत्र लाइब्रेरी')}</span><span className="h-sub text-xs">{t('Geometry, mensuration, trigonometry, algebra', 'ज्यामिति, क्षेत्रमिति, त्रिकोणमिति, बीजगणित')}</span></span></Link>
            <Link href="/practice/" className="h-card flex items-center gap-3"><Play size={22} className="h-acc" /><span><span className="block font-bold">{t('Quizzes and Formula Builder', 'क्विज़ और फ़ॉर्मूला बिल्डर')}</span><span className="h-sub text-xs">{t('Visual games and mock tests', 'विज़ुअल खेल और मॉक टेस्ट')}</span></span></Link>
            <Link href="/speed/" className="h-card flex items-center gap-3"><Zap size={22} className="h-acc" /><span><span className="block font-bold">{t('Speed maths', 'स्पीड मैथ्स')}</span><span className="h-sub text-xs">{t('Squares, cubes, tables', 'वर्ग, घन, पहाड़े')}</span></span></Link>
          </div>

          <p className="h-label mb-2 mt-5">{t('Word problems (exam style)', 'शब्द समस्याएँ (परीक्षा शैली)')}</p>
          <button className="h-card mb-3 flex w-full items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => startQuiz('words', ['Mixed arithmetic', 'मिश्रित अंकगणित'], buildWordQuiz(15, newSeed()), view)} data-word="mixed">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><Shuffle size={22} /></div>
            <span className="flex-1"><span className="block font-extrabold">{t('Mixed arithmetic: 15 questions', 'मिश्रित अंकगणित: 15 प्रश्न')}</span><span className="h-sub text-xs">{t('Every topic, with step-by-step solutions', 'हर टॉपिक, चरण-दर-चरण हल के साथ')}</span></span>
          </button>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {WORD_TOPICS.map((w) => {
              const st = p.chap[`w:${w.id}`];
              return (
                <button key={w.id} className="h-card flex items-center gap-3 text-left" onClick={() => startQuiz('words', [w.en, w.hi], buildWordQuiz(10, newSeed(), [w.id]), view)} data-word={w.id}>
                  <span className="h-math grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-xs text-[var(--acc)]">{w.icon}</span>
                  <span className="min-w-0"><span className="block text-sm font-bold leading-tight">{hi ? w.hi : w.en}</span>{st && <span className="h-sub text-xs">{Math.round((st.c / st.q) * 100)}%</span>}</span>
                </button>
              );
            })}
          </div>

          <p className="h-label mb-2 mt-5">{t('Mental-maths lessons', 'मानसिक गणित के पाठ')}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {LESSONS.map((l) => (
              <button key={l.id} className="h-card flex items-center gap-3 text-left" onClick={() => setView({ k: 'lesson', id: l.id })} data-lesson={l.id}>
                <Zap size={20} className="h-acc shrink-0" />
                <span className="flex-1 text-sm font-bold leading-tight">{l.title[L]}</span>
                <ChevronRight size={18} className="text-[var(--ht2)]" />
              </button>
            ))}
          </div>
        </div>
      );
    }
    if (view.id === 'reason') {
      return (
        <div>
          {header}
          <button className="h-card mb-3 flex w-full items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => startQuiz('reason', ['Mixed reasoning', 'मिश्रित रीज़निंग'], buildReasoningQuiz(15, newSeed()), view)} data-reason="mixed">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><Shuffle size={22} /></div>
            <span className="flex-1"><span className="block font-extrabold">{t('Mixed reasoning: 15 questions', 'मिश्रित रीज़निंग: 15 प्रश्न')}</span><span className="h-sub text-xs">{t('All topics together, like in the exam', 'सभी टॉपिक एक साथ, परीक्षा की तरह')}</span></span>
          </button>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {REASON_TOPICS.map((r) => (
              <button key={r.id} className="h-card flex items-center gap-3 text-left" onClick={() => startQuiz('reason', [r.en, r.hi], buildReasoningQuiz(10, newSeed(), [r.id]), view)} data-reason={r.id}>
                <span className="h-math grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--acc-soft)] text-xs text-[var(--acc)]">{r.icon}</span>
                <span className="text-sm font-bold leading-tight">{hi ? r.hi : r.en}</span>
              </button>
            ))}
          </div>
          <p className="h-sub mt-3">{t('Questions are made fresh every time, so you can practise as much as you like.', 'प्रश्न हर बार नए बनते हैं, इसलिए आप जितना चाहें अभ्यास कर सकते हैं।')}</p>
        </div>
      );
    }
    return (
      <div>
        {header}
        {view.id === 'hindi' && <Link href="/notes/" className="h-card mb-3 flex items-center gap-3" style={{ borderColor: 'var(--acc)' }} data-notes-link><NotebookText size={22} className="h-acc" /><span className="flex-1"><span className="block font-extrabold">{t('Hindi grammar notes', 'हिंदी व्याकरण नोट्स')}</span><span className="h-sub text-xs">{t('11 topics: sandhi, samas, muhavre, vartani and more. Big text and PDF download.', '11 टॉपिक: संधि, समास, मुहावरे, वर्तनी और भी। बड़े अक्षर और PDF डाउनलोड।')}</span></span><ChevronRight size={18} /></Link>}
        {view.id === 'physics' && <Link href="/formulas/" className="h-card mb-3 flex items-center gap-3"><BookOpen size={22} className="h-acc" /><span className="flex-1 font-bold">{t('Physics formulas (in the formula library)', 'भौतिकी के सूत्र (सूत्र लाइब्रेरी में)')}</span><ChevronRight size={18} /></Link>}
        <button className="h-card mb-3 flex w-full items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => startQuiz('subject', [sub.en, sub.hi], buildSetQuiz(sets, 15, newSeed()), view)} data-subject-quiz>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><Shuffle size={22} /></div>
          <span className="flex-1"><span className="block font-extrabold">{t('Mixed quiz: 15 questions', 'मिश्रित क्विज़: 15 प्रश्न')}</span><span className="h-sub text-xs">{t('From every topic of this subject', 'इस विषय के हर टॉपिक से')}</span></span>
        </button>
        <div className="grid gap-3 sm:grid-cols-2">
          {sets.map((s) => (
            <button key={s.id} className="h-card flex items-center gap-3 text-left" onClick={() => setView({ k: 'set', id: s.id })} data-set={s.id}>
              <Ring value={learned(s) / s.items.length} size={46} stroke={5}><span className="text-[0.65rem]">{s.items.length}</span></Ring>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-tight">{hi ? s.hi : s.en}</span><span className="h-sub text-xs">{s.kind === 'order' ? t('Ordered list · memory walk', 'क्रमबद्ध सूची · मेमोरी वॉक') : t('Pairs · match game', 'जोड़े · मिलान खेल')}</span></span>
              <ChevronRight size={18} className="text-[var(--ht2)]" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* ───── home: exam and subjects ───── */
  const mine = exam.subjects;
  const others = SUBJECTS.map((s) => s.id).filter((s) => !mine.includes(s));
  const total = exam.sections.reduce((a, s) => a + s.n, 0);
  const tileOf = (id: SubjectId) => {
    const s = subjectOf(id)!;
    const st = p.chap[id];
    return (
      <button key={id} className="h-card flex items-center gap-3 text-left" onClick={() => setView({ k: 'subject', id })} data-subject={id}>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc-soft)] text-xl">{s.emoji}</span>
        <span className="min-w-0 flex-1"><span className="block font-bold leading-tight">{hi ? s.hi : s.en}</span><span className="h-sub text-xs">{st ? `${Math.round((st.c / st.q) * 100)}% · ${st.q} ${t('questions', 'प्रश्न')}` : id === 'maths' ? t('Formulas, quizzes, speed', 'सूत्र, क्विज़, स्पीड') : id === 'reason' ? `${REASON_TOPICS.length} ${t('topics', 'टॉपिक')}` : `${setsOf(id).length} ${t('topics', 'टॉपिक')}`}</span></span>
        <ChevronRight size={18} className="text-[var(--ht2)]" />
      </button>
    );
  };
  const sizes: [number, string][] = [[0.25, t('Quick', 'छोटा')], [0.5, t('Half', 'आधा')], [1, t('Full', 'पूरा')]];

  return (
    <div>
      <PageTitle title={t('Subjects', 'विषय')} sub={t('Pick your exam once. The app shows its subjects and real test pattern.', 'अपनी परीक्षा एक बार चुनें। ऐप उसके विषय और असली टेस्ट पैटर्न दिखाएगा।')} />

      <div className="h-card mb-4" style={{ borderColor: 'var(--acc)' }}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0"><p className="h-label h-acc">{t('My exam', 'मेरी परीक्षा')}</p><h2 className="truncate text-lg font-extrabold">{hi ? exam.hi : exam.en}</h2></div>
          <button className="h-btn ghost sm shrink-0" onClick={() => setPick(true)} data-exam-change>{t('Change', 'बदलें')}</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {exam.sections.map((s) => <span key={s.en} className="h-chip" style={{ minHeight: 30, cursor: 'default' }}>{hi ? s.hi : s.en} · {s.n}</span>)}
        </div>
        <p className="h-sub mt-2 text-xs">
          {t(`${total} questions · ${exam.minutes} minutes · +${fmtNum(exam.marks)} for right`, `${total} प्रश्न · ${exam.minutes} मिनट · सही पर +${fmtNum(exam.marks)}`)}
          {exam.neg ? t(`, −${fmtNum(exam.neg)} for wrong`, `, गलत पर −${fmtNum(exam.neg)}`) : t(', no negative marking', ', नेगेटिव मार्किंग नहीं')}
        </p>
        <p className="h-label mb-1.5 mt-3">{t('Share of the paper (study the big ones first)', 'पेपर में हिस्सा (बड़े हिस्से पहले पढ़ें)')}</p>
        <div className="flex flex-wrap gap-1.5" data-share>
          {subjectShare(exam).map((x) => { const sub = subjectOf(x.id)!; return <button key={x.id} className="h-chip" style={{ minHeight: 30 }} onClick={() => setView({ k: 'subject', id: x.id })}>{hi ? sub.hi : sub.en} · {x.pct}%</button>; })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Timer size={18} className="h-acc" />
          <span className="text-sm font-bold">{t('Mock test in this pattern:', 'इसी पैटर्न में मॉक टेस्ट:')}</span>
          {sizes.map(([sc, label]) => (
            <button key={sc} className="h-chip on" onClick={() => startMock(sc)} data-mock={sc}>{label} · {Math.round(total * sc)}</button>
          ))}
        </div>
        <p className="h-sub mt-2 text-xs">{t('Patterns change with each notification. Check the latest official notification before the exam.', 'पैटर्न हर विज्ञप्ति के साथ बदल सकता है। परीक्षा से पहले नवीनतम आधिकारिक विज्ञप्ति ज़रूर देखें।')}</p>
      </div>

      <div className="h-card mb-4 flex flex-wrap items-center gap-3" data-weekly>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-xl text-[var(--acc-ink)]">🏆</span>
        <span className="min-w-0 flex-1"><span className="block font-extrabold">{t("This week's L4S test", 'इस हफ़्ते का L4S टेस्ट')}</span><span className="h-sub text-xs">{weekly ? t(`Done: ${weekly.marks}/${weekly.outOf}. New test on Monday.`, `पूरा: ${weekly.marks}/${weekly.outOf}। नया टेस्ट सोमवार को।`) : t('Same paper for every L4S student this week. One attempt.', 'इस हफ़्ते हर L4S विद्यार्थी के लिए एक ही पेपर। एक प्रयास।')}</span></span>
        {weekly ? <Link href="/member/" className="h-btn ghost sm">{t('Send score', 'स्कोर भेजें')}</Link> : <button className="h-btn sm" onClick={startWeekly} data-weekly-start>{t('Start', 'शुरू करें')}</button>}
      </div>

      <Link href="/tests/" className="h-card mb-4 flex items-center gap-3" data-tests-link>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc-soft)] text-[var(--acc)]"><ClipboardCheck size={22} /></span>
        <span className="min-w-0 flex-1"><span className="block font-extrabold">{t('Test series', 'टेस्ट सीरीज़')}</span><span className="h-sub text-xs">{t('SSC CGL PYQ, reasoning, GK marathon and SSC JE 2025 papers', 'SSC CGL PYQ, रीज़निंग, जीके मैराथन और SSC JE 2025 के पेपर')}</span></span>
        <ChevronRight size={18} className="text-[var(--ht2)]" />
      </Link>

      <p className="h-label mb-2">{t('Subjects for this exam', 'इस परीक्षा के विषय')}</p>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">{mine.map(tileOf)}</div>
      {others.length > 0 && (
        <>
          <p className="h-label mb-2">{t('Other subjects', 'अन्य विषय')}</p>
          <div className="grid gap-3 sm:grid-cols-2">{others.map(tileOf)}</div>
        </>
      )}

      <Modal open={pick} onClose={() => setPick(false)} title={t('Choose your exam', 'अपनी परीक्षा चुनें')}>
        <div className="grid gap-2">
          {EXAMS.map((e) => (
            <button key={e.id} className={`h-card-2 flex min-h-12 items-center justify-between gap-3 text-left font-semibold ${e.id === exam.id ? 'outline outline-2 outline-[var(--acc)]' : ''}`} onClick={() => { up((d) => { d.settings.exam = e.id; }); setPick(false); }} data-exam={e.id}>
              <span>{hi ? e.hi : e.en}</span>
              <span className="h-sub text-xs">{e.sections.reduce((a, s) => a + s.n, 0)} Q</span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
