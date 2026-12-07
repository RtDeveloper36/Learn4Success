'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, Check, ClipboardCheck, NotebookText, Download, IdCard, CalendarClock, Flame, Layers, ListTodo, Megaphone, Puzzle, Target, Zap } from 'lucide-react';
import { CHAPTERS, FORMULAS } from '@/content/formulas';
import { NOTICES } from '@/content/notices';
import { BRAND, STUDIO_PATH } from '@/lib/brand';
import { dayKey, daysBetween, fmtClock } from '@/lib/hub/dates';
import { SUBJECTS, examOf, subjectOf } from '@/lib/hub/exams';

const SUBJECT_IDS: string[] = SUBJECTS.map((s) => s.id);
import { useIntent } from '@/lib/hub/intent';
import { hashStr } from '@/lib/hub/rng';
import { dueIds } from '@/lib/hub/srs';
import { STREAK_MIN_Q, dayCounts, streakInfo, useP, useT } from '@/lib/hub/store';
import { topicName } from '@/lib/hub/names';
import { weekKey } from '@/lib/hub/dates';
import { timeLeft } from '@/lib/hub/timer';
import { formulaText } from '@/components/hub/FormulaCard';
import { Fx } from '@/components/hub/Fx';
import { CountUp, Ring } from '@/components/hub/ui';

export default function HomePage() {
  const p = useP();
  const t = useT();
  const router = useRouter();
  const hi = p.settings.lang === 'hi';
  const today = dayKey();
  const hour = new Date().getHours();
  const greet = hour < 12 ? t('Good morning', 'सुप्रभात') : hour < 17 ? t('Good afternoon', 'नमस्ते') : t('Good evening', 'शुभ संध्या');
  const info = streakInfo(p);
  const streak = info.n;
  const todayCounts = dayCounts(p.days[today]);
  const day = p.days[today] ?? { q: 0, c: 0, min: 0 };
  const due = dueIds(p).length;
  const tasks = p.tasks.filter((x) => x.due <= today && (!x.done || x.doneAt === today));
  const tasksDone = tasks.filter((x) => x.done).length;
  const quizLive = !!p.quiz && !p.quiz.done;
  const builderLive = !!p.builder && p.builder.round < p.builder.ids.length;
  const daysLeft = p.settings.examDate ? daysBetween(today, p.settings.examDate) : null;
  const calc = FORMULAS.filter((f) => f.parts);
  const fotd = calc[hashStr(today) % calc.length];
  const goal = p.settings.goal || 30;
  const exam = examOf(p.settings.exam);

  // weakest chapter with at least 5 answers, otherwise a chapter not practised yet
  const scored = CHAPTERS.map((c) => ({ c, s: p.chap[c.id] })).filter((x) => FORMULAS.some((f) => f.ch === x.c.id && f.parts));
  const weak = scored.filter((x) => x.s && x.s.q >= 5).sort((a, b) => a.s!.c / a.s!.q - b.s!.c / b.s!.q)[0] ?? scored.find((x) => !x.s) ?? scored[0];
  const quote = BRAND.quotes[hashStr(`q${today}`) % BRAND.quotes.length];
  const totalQ = Object.values(p.days).reduce((a, d) => a + d.q, 0);
  const backupDue = totalQ >= 50 && (!p.lastBackup || daysBetween(p.lastBackup, today) >= 14);
  const feeSoon = p.member.feeDue && daysBetween(today, p.member.feeDue) <= 3 ? daysBetween(today, p.member.feeDue) : null;
  // weakest topic overall (any subject) with at least 5 answers
  const weakAny = Object.entries(p.chap).filter(([, v]) => v.q >= 5).sort((a, b) => a[1].c / a[1].q - b[1].c / b[1].q)[0];
  const weeklyDone = !!p.weekly[weekKey()];
  const plan = [
    { k: 'revise', done: due === 0 && p.mistakes.length === 0, title: due > 0 ? t(`Revise ${due} cards that are due`, `${due} बाकी कार्ड दोहराएँ`) : p.mistakes.length > 0 ? t(`Revise ${Math.min(15, p.mistakes.length)} questions from your error notebook`, `गलतियों की कॉपी से ${Math.min(15, p.mistakes.length)} प्रश्न दोहराएँ`) : t('Nothing to revise today', 'आज दोहराने को कुछ नहीं'), sub: t('Spaced revision keeps facts in memory', 'अंतराल रिवीज़न से तथ्य याद रहते हैं'), go: () => go(due > 0 ? 'hub' : 'errors') },
    { k: 'weak', done: day.q >= goal, title: weakAny ? t(`Practise your weak topic: ${topicName(weakAny[0], false)}`, `कमज़ोर टॉपिक का अभ्यास: ${topicName(weakAny[0], true)}`) : t(`Practise: ${weak.c.en}`, `अभ्यास करें: ${weak.c.hi}`), sub: weakAny ? t(`Accuracy ${Math.round((weakAny[1].c / weakAny[1].q) * 100)}% · today ${day.q}/${goal} questions`, `शुद्धता ${Math.round((weakAny[1].c / weakAny[1].q) * 100)}% · आज ${day.q}/${goal} प्रश्न`) : t(`Today ${day.q}/${goal} questions`, `आज ${day.q}/${goal} प्रश्न`), go: () => { if (weakAny && !CHAPTERS.some((c) => c.id === weakAny[0])) { useIntent.setState({ subject: (weakAny[0].startsWith('w:') ? 'maths' : SUBJECT_IDS.includes(weakAny[0]) ? weakAny[0] : 'maths') as never }); router.push('/subjects/'); } else { useIntent.setState({ chapter: (weakAny ? weakAny[0] : weak.c.id) as never }); router.push('/practice/'); } } },
    { k: 'daily', done: p.daily[today] !== undefined, title: t('Daily challenge: 5 questions', 'आज की चुनौती: 5 प्रश्न'), sub: p.daily[today] !== undefined ? t(`Done: ${p.daily[today]}/5`, `पूरा: ${p.daily[today]}/5`) : t('About 3 minutes', 'लगभग 3 मिनट'), go: () => router.push('/practice/') },
    ...(weeklyDone ? [] : [{ k: 'weekly', done: false, title: t("This week's L4S test", 'इस हफ़्ते का L4S टेस्ट'), sub: t('Same paper for every L4S student', 'हर L4S विद्यार्थी के लिए एक ही पेपर'), go: () => router.push('/subjects/') }]),
  ];
  const go = (view: string) => {
    useIntent.setState({ view });
    router.push('/practice/');
  };

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="h-sub">{greet},</p>
          <h1 className="truncate text-2xl font-extrabold tracking-tight">{p.name} 👋</h1>
        </div>
        <div className="h-chip on shrink-0" aria-label={t(`${streak} day streak`, `${streak} दिन की स्ट्रीक`)}>
          <Flame size={16} /> <CountUp value={streak} /> {t('day streak', 'दिन')}
        </div>
      </div>

      {(quizLive || builderLive) && (
        <button className="h-card h-rise flex items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => go(quizLive ? 'quiz' : 'builder')} data-home-resume>
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><ArrowRight size={22} /></div>
          <span className="min-w-0 flex-1">
            <span className="h-label h-acc block">{t('Continue where you left', 'जहाँ छोड़ा था वहीं से जारी रखें')}</span>
            <span className="block font-bold">
              {quizLive
                ? `${p.quiz!.title[hi ? 1 : 0]} · ${t('question', 'प्रश्न')} ${p.quiz!.i + 1}/${p.quiz!.qs.length}${p.quiz!.limit ? ` · ${fmtClock(p.quiz!.limit * 1000 - p.quiz!.elapsed)}` : ''}`
                : `${t('Formula Builder', 'फ़ॉर्मूला बिल्डर')} · ${t('round', 'राउंड')} ${p.builder!.round + 1}/${p.builder!.ids.length}`}
            </span>
          </span>
        </button>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="h-card flex items-center gap-3">
          <Ring value={day.q / goal} size={60} stroke={7}><span className="text-sm"><CountUp value={day.q} /></span></Ring>
          <div><p className="text-sm font-bold">{t('Questions today', 'आज के प्रश्न')}</p><p className="h-sub text-xs">{t(`Goal ${goal}`, `लक्ष्य ${goal}`)} · {day.q ? Math.round((day.c / day.q) * 100) : 0}%</p></div>
        </div>
        <Link href="/todo/" className="h-card flex items-center gap-3">
          <Ring value={tasks.length ? tasksDone / tasks.length : 0} size={60} stroke={7}><span className="text-sm">{tasksDone}/{tasks.length}</span></Ring>
          <div><p className="text-sm font-bold">{t('Tasks today', 'आज के कार्य')}</p><p className="h-sub text-xs">{day.min} {t('min focused', 'मिनट फ़ोकस')}{p.timer.running ? ` · ${fmtClock(timeLeft(p))}` : ''}</p></div>
        </Link>
        <button className="h-card flex items-center gap-3 text-left" onClick={() => router.push('/practice/')}>
          <div className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-[var(--acc-soft)] text-[var(--acc)]"><Layers size={24} /></div>
          <div><p className="text-sm font-bold"><CountUp value={due} /> {t('revisions due', 'रिवीज़न बाकी')}</p><p className="h-sub text-xs">{t('Flashcards, spaced revision', 'फ़्लैशकार्ड, अंतराल रिवीज़न')}</p></div>
        </button>
        <Link href="/todo/" className="h-card flex items-center gap-3">
          <div className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-[var(--acc-soft)] text-[var(--acc)]"><Target size={24} /></div>
          <div>{daysLeft !== null && daysLeft >= 0 ? (<><p className="text-sm font-bold"><CountUp value={daysLeft} /> {t('days left', 'दिन बाकी')}</p><p className="h-sub text-xs">{hi ? exam.hi : exam.en}</p></>) : (<><p className="text-sm font-bold">{t('Set exam date', 'परीक्षा तिथि चुनें')}</p><p className="h-sub text-xs">{t('Start your countdown', 'काउंटडाउन शुरू करें')}</p></>)}</div>
        </Link>
      </div>

      <div className="h-card" style={{ borderColor: 'var(--acc)' }} data-today>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="font-extrabold">{t("Today's plan", 'आज की योजना')}</p>
          <span className="h-sub text-xs">{todayCounts ? t('Streak safe for today ✓', 'आज की स्ट्रीक सुरक्षित ✓') : t(`${Math.max(0, STREAK_MIN_Q - day.q)} more questions keep your streak`, `स्ट्रीक के लिए ${Math.max(0, STREAK_MIN_Q - day.q)} प्रश्न और`)}</span>
        </div>
        <div className="grid gap-2">
          {plan.map((x) => (
            <button key={x.k} className="h-card-2 flex min-h-14 items-center gap-3 text-left" onClick={x.go} data-plan={x.k}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2" style={x.done ? { background: 'var(--ok)', borderColor: 'var(--ok)', color: '#000' } : { borderColor: 'var(--hl)' }}>{x.done && <Check size={16} />}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold" style={x.done ? { textDecoration: 'line-through', opacity: 0.6 } : undefined}>{x.title}</span><span className="h-sub text-xs">{x.sub}</span></span>
              <ArrowRight size={16} className="h-acc shrink-0" />
            </button>
          ))}
        </div>
        {info.frozen.length > 0 && <p className="h-sub mt-2 text-xs">❄️ {t('One missed day this week was forgiven. Your streak is safe.', 'इस हफ़्ते का एक छूटा दिन माफ़ कर दिया गया। आपकी स्ट्रीक सुरक्षित है।')}</p>}
      </div>

      {feeSoon !== null && (
        <Link href="/member/" className="h-card flex items-center gap-3" style={{ borderColor: 'var(--warn)' }} data-fee>
          <IdCard size={22} style={{ color: 'var(--warn)' }} />
          <span className="flex-1 text-sm font-semibold">{feeSoon < 0 ? t(`Your library fee was due ${-feeSoon} days ago.`, `आपकी लाइब्रेरी फ़ीस ${-feeSoon} दिन पहले देय थी।`) : feeSoon === 0 ? t('Your library fee is due today.', 'आपकी लाइब्रेरी फ़ीस आज देय है।') : t(`Your library fee is due in ${feeSoon} days.`, `आपकी लाइब्रेरी फ़ीस ${feeSoon} दिन में देय है।`)}</span>
        </Link>
      )}
      {backupDue && (
        <Link href="/settings/" className="h-card flex items-center gap-3" data-backup-reminder>
          <Download size={22} className="h-acc" />
          <span className="flex-1 text-sm font-semibold">{t('Your progress lives only on this device. Download a backup now (takes 5 seconds).', 'आपकी प्रगति केवल इसी डिवाइस पर है। अभी बैकअप डाउनलोड करें (5 सेकंड लगेंगे)।')}</span>
          <ArrowRight size={18} className="h-acc" />
        </Link>
      )}

      <div className="h-card">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate font-extrabold"><span className="h-label h-acc mr-2">{t('My exam', 'मेरी परीक्षा')}</span>{hi ? exam.hi : exam.en}</p>
          <Link href="/subjects/" className="h-btn ghost sm shrink-0">{t('All subjects', 'सभी विषय')}</Link>
        </div>
        <div className="h-scroll flex gap-2">
          {exam.subjects.map((id) => {
            const sub = subjectOf(id)!;
            const st = p.chap[id];
            return (
              <button key={id} className="h-card-2 flex min-w-28 shrink-0 flex-col items-center gap-1 text-center" onClick={() => { useIntent.setState({ subject: id }); router.push('/subjects/'); }}>
                <span className="text-2xl" aria-hidden>{sub.emoji}</span>
                <span className="text-xs font-bold leading-tight">{hi ? sub.hi : sub.en}</span>
                <span className="h-sub text-[0.65rem]">{st ? `${Math.round((st.c / st.q) * 100)}%` : t('start', 'शुरू करें')}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {[
          { href: '/tests/', icon: ClipboardCheck, en: 'Test series', hi: 'टेस्ट सीरीज़' },
          { href: '/notes/', icon: NotebookText, en: 'Hindi notes', hi: 'हिंदी नोट्स' },
          { href: '/formulas/', icon: BookOpen, en: 'Formulas', hi: 'सूत्र' },
          { href: '/practice/', icon: Puzzle, en: 'Quizzes', hi: 'क्विज़' },
          { href: '/speed/', icon: Zap, en: 'Speed', hi: 'स्पीड' },
          { href: STUDIO_PATH, icon: CalendarClock, en: 'Timetable', hi: 'टाइमटेबल' },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="h-card flex flex-col items-center gap-1.5 px-2 py-3 text-center text-xs font-bold">
            <x.icon size={22} className="h-acc" /> {t(x.en, x.hi)}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Link href="/formulas/" className="h-card block">
          <p className="h-label h-acc mb-1">{t('Formula of the day', 'आज का सूत्र')}</p>
          <p className="font-bold">{hi ? fotd.hi : fotd.en}</p>
          <p className="mt-1 text-xl text-[var(--acc)]"><Fx>{formulaText(fotd)}</Fx></p>
        </Link>
        <div className="h-card">
          <p className="h-label mb-2 flex items-center gap-2"><Megaphone size={14} /> {t('Library notice board', 'लाइब्रेरी सूचना पट')}</p>
          <ul className="grid gap-2">
            {NOTICES.slice(0, 3).map((n) => (
              <li key={n.date + n.en} className="flex gap-2 text-sm">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: daysBetween(n.date, today) <= 7 ? 'var(--acc)' : 'var(--hl)' }} />
                <span>{hi ? n.hi : n.en} <span className="h-sub text-xs">· {n.date}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {tasks.length === 0 && (
        <Link href="/todo/" className="h-card flex items-center gap-3">
          <ListTodo size={22} className="h-acc" />
          <span className="flex-1 text-sm font-semibold">{t('No tasks for today yet. Plan your day in one minute.', 'आज के लिए अभी कोई कार्य नहीं। एक मिनट में दिन की योजना बनाएँ।')}</span>
          <ArrowRight size={18} className="h-acc" />
        </Link>
      )}

      <p className="h-sub px-2 py-3 text-center italic">“{quote}”</p>
    </div>
  );
}
