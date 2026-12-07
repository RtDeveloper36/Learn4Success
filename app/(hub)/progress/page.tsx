'use client';

import { Award, Flame, Share2 } from 'lucide-react';
import { examOf, subjectOf } from '@/lib/hub/exams';
import { topicName } from '@/lib/hub/names';
import { shareScoreCard } from '@/lib/hub/share';
import { CHAPTERS, FORMULAS } from '@/content/formulas';
import { addDays, dayKey, weekKey } from '@/lib/hub/dates';
import { SUBJECTS } from '@/lib/hub/exams';
import { factsOf, masteryOf } from '@/lib/hub/facts';
import { streakOf, useP, useT, useUp } from '@/lib/hub/store';
import { CountUp, PageTitle, Ring } from '@/components/hub/ui';

export default function ProgressPage() {
  const p = useP();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const today = dayKey();
  const streak = streakOf(p);
  const days = Object.values(p.days);
  const totalQ = days.reduce((a, d) => a + d.q, 0);
  const totalC = days.reduce((a, d) => a + d.c, 0);
  const totalMin = days.reduce((a, d) => a + d.min, 0);
  const known = FORMULAS.filter((f) => p.f[f.id]?.st === 'know').length;
  const mastered = (set: 'sq' | 'cb' | 'tb') => factsOf(set).filter((f) => masteryOf(p.facts[f.key]) === 3).length;
  const sq = mastered('sq');
  const cb = mastered('cb');
  const tb = mastered('tb');

  // last 12 weeks, oldest first, columns = weeks
  const start = addDays(today, -83);
  const cells = Array.from({ length: 84 }, (_, i) => {
    const k = addDays(start, i);
    const d = p.days[k];
    const score = d ? d.q + d.min : 0;
    return { k, level: score === 0 ? 0 : score < 15 ? 1 : score < 40 ? 2 : 3 };
  });
  const week = Array.from({ length: 7 }, (_, i) => {
    const k = addDays(today, i - 6);
    return { k, d: p.days[k] ?? { q: 0, c: 0, min: 0 } };
  });
  const maxQ = Math.max(10, ...week.map((w) => w.d.q));

  const badges: { en: string; hi: string; got: boolean; emoji: string }[] = [
    { en: 'First step: 10 questions', hi: 'पहला कदम: 10 प्रश्न', got: totalQ >= 10, emoji: '🌱' },
    { en: '3-day streak', hi: '3 दिन की स्ट्रीक', got: streak >= 3, emoji: '🔥' },
    { en: '7-day streak', hi: '7 दिन की स्ट्रीक', got: streak >= 7, emoji: '🏅' },
    { en: 'Squares master (40 of 50)', hi: 'वर्ग मास्टर (50 में से 40)', got: sq >= 40, emoji: '²' },
    { en: 'Cubes master (16 of 20)', hi: 'घन मास्टर (20 में से 16)', got: cb >= 16, emoji: '³' },
    { en: 'Tables champion (200 facts)', hi: 'पहाड़ा चैंपियन (200 तथ्य)', got: tb >= 200, emoji: '✖️' },
    { en: '50 formulas learned', hi: '50 सूत्र सीखे', got: known >= 50, emoji: '📘' },
    { en: 'Formula Builder 100%', hi: 'फ़ॉर्मूला बिल्डर 100%', got: (p.best.builder ?? 0) >= 100, emoji: '🧩' },
    { en: '500 questions solved', hi: '500 प्रश्न हल किए', got: totalQ >= 500, emoji: '🚀' },
    { en: '10 hours of focus', hi: '10 घंटे फ़ोकस', got: totalMin >= 600, emoji: '⏱️' },
  ];
  // timed tests: last 10, as percent of full marks
  const up = useUp();
  const exam = examOf(p.settings.exam);
  const mocks = p.mocks.slice(-10).map((m) => ({ ...m, pct: Math.max(0, Math.round((m.marks / m.outOf) * 100)) }));
  const target = p.target[exam.id] ?? 0;
  const W = 320, H = 120;
  const px = (i: number) => (mocks.length === 1 ? W / 2 : 8 + (i * (W - 16)) / (mocks.length - 1));
  const py = (v: number) => H - 8 - (v / 100) * (H - 16);

  // weekly report: this week (from Monday) against last week
  const wk = weekKey(today);
  const sumWeek = (startKey: string) => {
    let q = 0, c = 0, min = 0;
    for (let i = 0; i < 7; i++) { const d = p.days[addDays(startKey, i)]; if (d) { q += d.q; c += d.c; min += d.min; } }
    return { q, c, min, acc: q ? Math.round((c / q) * 100) : 0 };
  };
  const tw = sumWeek(wk);
  const lw = sumWeek(addDays(wk, -7));
  const bySub = new Map<string, number>();
  p.focus.filter((f) => f.d >= wk).forEach((f) => bySub.set(f.sub, (bySub.get(f.sub) ?? 0) + f.min));
  const subRows = [...bySub.entries()].sort((a, b) => b[1] - a[1]);
  const ranked = Object.entries(p.chap).filter(([, v]) => v.q >= 5).sort((a, b) => a[1].c / a[1].q - b[1].c / b[1].q);
  const weakest = ranked[0];
  const best = ranked[ranked.length - 1];
  const hrs = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;
  const subName = (id: string) => { const sb = subjectOf(id); return sb ? (hi ? sb.hi : sb.en) : t('Other', 'अन्य'); };

  const LEVEL = ['var(--hs2)', 'rgba(154,255,1,0.25)', 'rgba(154,255,1,0.55)', 'var(--acc)'];

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageTitle title={t('My progress', 'मेरी प्रगति')} sub={t('Everything here is saved on this device only.', 'यहाँ सब कुछ केवल इसी डिवाइस पर सेव है।')} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="h-card"><p className="h-label">{t('Streak', 'स्ट्रीक')}</p><p className="mt-1 flex items-center gap-2 text-3xl font-extrabold"><Flame className="h-acc" size={26} /><CountUp value={streak} /></p><p className="h-sub text-xs">{t('days in a row', 'लगातार दिन')}</p></div>
        <div className="h-card"><p className="h-label">{t('Questions', 'प्रश्न')}</p><p className="mt-1 text-3xl font-extrabold"><CountUp value={totalQ} /></p><p className="h-sub text-xs">{totalQ ? Math.round((totalC / totalQ) * 100) : 0}% {t('accuracy', 'शुद्धता')}</p></div>
        <div className="h-card"><p className="h-label">{t('Focus time', 'फ़ोकस समय')}</p><p className="mt-1 text-3xl font-extrabold"><CountUp value={Math.floor(totalMin / 60)} />h {totalMin % 60}m</p><p className="h-sub text-xs">{t('with the focus timer', 'फ़ोकस टाइमर के साथ')}</p></div>
        <div className="h-card"><p className="h-label">{t('Formulas learned', 'सीखे गए सूत्र')}</p><p className="mt-1 text-3xl font-extrabold"><CountUp value={known} /><span className="text-base text-[var(--ht2)]">/{FORMULAS.length}</span></p><p className="h-sub text-xs">{t('marked "I know this"', '"मुझे आता है" चिह्नित')}</p></div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="h-card" data-mock-trend>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-extrabold">{t('My last 10 tests', 'मेरे पिछले 10 टेस्ट')}</p>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ht2)]">{t('Target', 'लक्ष्य')}
              <select className="h-input" style={{ minHeight: 34, padding: '0 8px', width: 'auto' }} value={target} onChange={(e) => up((d) => { d.target[exam.id] = Number(e.target.value); })} aria-label={t('Target score in percent', 'लक्ष्य स्कोर प्रतिशत में')} data-target>
                <option value={0}>–</option>
                {[40, 50, 60, 70, 75, 80, 85, 90].map((v) => <option key={v} value={v}>{v}%</option>)}
              </select>
            </label>
          </div>
          {mocks.length === 0 ? (
            <p className="h-sub">{t('Take a timed mock test from Subjects. Your scores will draw a line here, so you can see if you are improving.', 'विषय पेज से एक समयबद्ध मॉक टेस्ट दें। आपके स्कोर यहाँ एक रेखा बनाएँगे, जिससे सुधार दिखेगा।')}</p>
          ) : (
            <>
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t('Line chart of test scores in percent', 'टेस्ट स्कोर का रेखा चार्ट, प्रतिशत में')}>
                {[0, 50, 100].map((v) => <line key={v} x1={0} x2={W} y1={py(v)} y2={py(v)} stroke="var(--hl)" strokeWidth={1} />)}
                {target > 0 && <line x1={0} x2={W} y1={py(target)} y2={py(target)} stroke="var(--warn)" strokeWidth={1.5} strokeDasharray="5 4" />}
                {mocks.length > 1 && <polyline fill="none" stroke="var(--acc)" strokeWidth={2.5} strokeLinejoin="round" points={mocks.map((m, i) => `${px(i)},${py(m.pct)}`).join(' ')} />}
                {mocks.map((m, i) => <g key={i}><circle cx={px(i)} cy={py(m.pct)} r={4} fill="var(--acc)" /><text x={px(i)} y={py(m.pct) - 8} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ht)">{m.pct}</text></g>)}
              </svg>
              <p className="h-sub mt-1 text-xs">
                {t(`Latest ${mocks[mocks.length - 1].pct}% · best ${Math.max(...mocks.map((m) => m.pct))}%`, `नवीनतम ${mocks[mocks.length - 1].pct}% · सर्वश्रेष्ठ ${Math.max(...mocks.map((m) => m.pct))}%`)}
                {target > 0 && (mocks[mocks.length - 1].pct >= target ? t(' · target reached ✓', ' · लक्ष्य पूरा ✓') : t(` · ${target - mocks[mocks.length - 1].pct} points to your target`, ` · लक्ष्य से ${target - mocks[mocks.length - 1].pct} अंक दूर`))}
              </p>
            </>
          )}
        </div>
        <div className="h-card" data-weekly-report>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-extrabold">{t('This week', 'यह हफ़्ता')}</p>
            <button className="h-btn ghost sm" onClick={() => void shareScoreCard({ name: p.name, title: t('My study week', 'मेरा अध्ययन सप्ताह'), score: hrs(tw.min), line: `${tw.q} ${t('questions', 'प्रश्न')} · ${tw.acc}%` })}><Share2 size={14} /> {t('Share', 'शेयर')}</button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div className="h-card-2"><p className="text-lg font-extrabold">{hrs(tw.min)}</p><p className="h-sub text-xs">{t('focus', 'फ़ोकस')} ({t('last', 'पिछला')}: {hrs(lw.min)})</p></div>
            <div className="h-card-2"><p className="text-lg font-extrabold">{tw.q}</p><p className="h-sub text-xs">{t('questions', 'प्रश्न')} ({t('last', 'पिछला')}: {lw.q})</p></div>
            <div className="h-card-2"><p className="text-lg font-extrabold" style={{ color: lw.q && tw.q ? (tw.acc >= lw.acc ? 'var(--ok)' : 'var(--bad)') : undefined }}>{tw.acc}%</p><p className="h-sub text-xs">{t('accuracy', 'शुद्धता')} ({t('last', 'पिछला')}: {lw.acc}%)</p></div>
          </div>
          {subRows.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{subRows.map(([id, m]) => <span key={id} className="h-chip">{subName(id)} · {hrs(m)}</span>)}</div>}
          <p className="mt-3 text-sm">
            {best && <span>{t('Best', 'सबसे अच्छा')}: <b style={{ color: 'var(--ok)' }}>{topicName(best[0], hi)}</b> · </span>}
            {weakest && <span>{t('Weakest', 'सबसे कमज़ोर')}: <b style={{ color: 'var(--bad)' }}>{topicName(weakest[0], hi)}</b></span>}
          </p>
          <p className="h-sub mt-1 text-xs">{weakest ? t(`Next week: give ${topicName(weakest[0], false)} 20 minutes a day, and take one mock test.`, `अगले हफ़्ते: ${topicName(weakest[0], true)} को रोज़ 20 मिनट दें, और एक मॉक टेस्ट दें।`) : t('Answer at least 5 questions in a topic to see your best and weakest topics.', 'सबसे अच्छे और कमज़ोर टॉपिक देखने के लिए किसी टॉपिक में कम से कम 5 प्रश्न हल करें।')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="h-card">
          <p className="mb-3 font-extrabold">{t('Last 7 days', 'पिछले 7 दिन')}</p>
          <div className="flex h-36 items-end gap-2">
            {week.map((w) => (
              <div key={w.k} className="flex h-full flex-1 flex-col items-center gap-1">
                <span className="text-[0.65rem] font-bold text-[var(--ht2)]">{w.d.q || ''}</span>
                <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t-lg bg-[var(--acc)]" style={{ height: `${Math.max(3, (w.d.q / maxQ) * 100)}%`, opacity: w.d.q ? 1 : 0.2 }} title={`${w.k}: ${w.d.q}`} /></div>
                <span className="text-[0.65rem] text-[var(--ht2)]">{w.k.slice(8)}</span>
              </div>
            ))}
          </div>
          <p className="h-sub mt-2 text-xs">{t('Questions answered per day', 'प्रतिदिन हल किए गए प्रश्न')}</p>
        </div>
        <div className="h-card">
          <p className="mb-3 font-extrabold">{t('Study calendar (12 weeks)', 'अध्ययन कैलेंडर (12 सप्ताह)')}</p>
          <div className="grid grid-flow-col grid-rows-7 gap-1" style={{ gridAutoColumns: '1fr' }}>
            {cells.map((c) => <span key={c.k} className="aspect-square rounded-[4px]" style={{ background: LEVEL[c.level], outline: c.k === today ? '1.5px solid var(--ht)' : 'none' }} title={c.k} />)}
          </div>
          <p className="h-sub mt-2 text-xs">{t('Brighter = more study that day', 'जितना चमकीला, उस दिन उतनी पढ़ाई')}</p>
        </div>
      </div>

      <div className="h-card">
        <p className="mb-3 font-extrabold">{t('Accuracy by subject and chapter', 'विषय और अध्यायवार शुद्धता')}</p>
        <div className="grid gap-2.5">
          {[...SUBJECTS.filter((x) => x.id !== 'maths').map((x) => ({ id: x.id as string, name: `${x.emoji} ${hi ? x.hi : x.en}` })), ...CHAPTERS.map((c) => ({ id: c.id as string, name: hi ? c.hi : c.en })), { id: 'speed', name: t('Speed maths', 'स्पीड मैथ्स') }].filter((c) => p.chap[c.id] || CHAPTERS.some((x) => x.id === c.id)).map((c) => {
            const s = p.chap[c.id];
            const acc = s && s.q ? s.c / s.q : 0;
            return (
              <div key={c.id} className="grid grid-cols-[9rem_1fr_3.5rem] items-center gap-2 text-sm sm:grid-cols-[13rem_1fr_4.5rem]">
                <span className="truncate font-semibold">{c.name}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[var(--hs2)]"><div className="h-full rounded-full" style={{ width: `${acc * 100}%`, background: !s ? 'transparent' : acc < 0.5 ? 'var(--bad)' : acc < 0.75 ? 'var(--warn)' : 'var(--ok)' }} /></div>
                <span className="text-right text-xs text-[var(--ht2)]">{s ? `${Math.round(acc * 100)}% · ${s.q}` : '–'}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[[t('Squares', 'वर्ग'), sq, 50], [t('Cubes', 'घन'), cb, 20], [t('Tables', 'पहाड़े'), tb, 300]].map(([name, v, total]) => (
          <div key={name as string} className="h-card flex items-center gap-3">
            <Ring value={(v as number) / (total as number)} size={64} stroke={7}><span className="text-xs">{v}/{total}</span></Ring>
            <div><p className="font-bold">{name}</p><p className="h-sub text-xs">{t('facts mastered', 'तथ्य पक्के')}</p></div>
          </div>
        ))}
      </div>

      <div className="h-card">
        <p className="mb-3 flex items-center gap-2 font-extrabold"><Award size={18} className="h-acc" /> {t('Badges', 'बैज')} · {badges.filter((b) => b.got).length}/{badges.length}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {badges.map((b) => (
            <div key={b.en} className="h-card-2 flex flex-col items-center gap-1 py-3 text-center" style={b.got ? { background: 'var(--acc-soft)' } : { opacity: 0.45 }}>
              <span className="text-2xl" aria-hidden>{b.emoji}</span>
              <span className="text-xs font-bold leading-tight">{hi ? b.hi : b.en}</span>
              <span className="sr-only">{b.got ? t('earned', 'मिला') : t('not yet earned', 'अभी नहीं मिला')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
