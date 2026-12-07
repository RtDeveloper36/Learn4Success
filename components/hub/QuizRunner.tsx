'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock, Flag, MessageSquareWarning, Share2, X } from 'lucide-react';
import { LIBRARY } from '@/content/library';
import { fmtClock } from '@/lib/hub/dates';
import { examOf } from '@/lib/hub/exams';
import { topicName } from '@/lib/hub/names';
import { WHYS, finishQuiz, isRight, scoreOf, sectionResults, setWhy, settleAnswer, topicResults, whyOf } from '@/lib/hub/quiz';
import { QOpt, QStem } from './QContent';
import type { Question } from '@/lib/hub/types';
import { shareScoreCard } from '@/lib/hub/share';
import { feedback } from '@/lib/hub/sound';
import { useP, useT, useUp } from '@/lib/hub/store';
import { Figure, hasFigure } from './Figure';
import { Fx } from './Fx';
import { QVis } from './QVis';
import { Confetti, Ring, toast } from './ui';

/** One tap: why did this go wrong? Saved in the error notebook. */
function WhyPicker({ q }: { q: Question }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const cur = whyOf(p, q);
  return (
    <div className="mt-3" data-why>
      <p className="h-label mb-1.5">{t('Why did it go wrong?', 'गलती क्यों हुई?')}</p>
      <div className="flex flex-wrap gap-1.5">
        {WHYS.map((w) => (
          <button key={w.id} className={`h-chip ${cur === w.id ? 'on' : ''}`} style={{ minHeight: 34, padding: '0 10px', fontSize: '0.75rem' }} aria-pressed={cur === w.id} onClick={() => up((d) => setWhy(d, q, w.id))}>
            {hi ? w.hi : w.en}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Sends the question to the library on WhatsApp (or copies it) so a wrong fact can be fixed. */
export function ReportButton({ q }: { q: Question }) {
  const t = useT();
  const send = () => {
    const text = `L4S Study Hub: I think this question has a mistake.\n\nQ: ${q.en}${q.expr ? `\n${q.expr}` : ''}\nOptions: ${q.opts.join(' | ')}\nMarked answer: ${q.drop ? 'dropped in the official key' : (q.opts[q.ans] ?? '-')}${q.src ? `\nSource: ${q.src}` : ''}\n\nWhat is wrong: `;
    if (LIBRARY.whatsapp) window.open(`https://wa.me/${LIBRARY.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    else {
      void navigator.clipboard?.writeText(text).catch(() => {});
      toast(t('Question copied. Please show it at the library desk.', 'प्रश्न कॉपी हो गया। कृपया लाइब्रेरी डेस्क पर दिखाएँ।'));
    }
  };
  return (
    <button className="mt-3 flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[var(--ht2)] underline" onClick={send} data-report>
      <MessageSquareWarning size={14} /> {t('Report a mistake in this question', 'इस प्रश्न में गलती बताएँ')}
    </button>
  );
}

export function QuizRunner({ onExit, onRetryMistakes }: { onExit: () => void; onRetryMistakes: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const s = p.quiz;
  const [palette, setPalette] = useState(false);
  const running = !!s && !s.done;

  // The clock only moves while the quiz is open and visible, and is saved every second:
  // after a power cut the student comes back with the same time left.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      up((d) => {
        if (!d.quiz || d.quiz.done) return;
        d.quiz.elapsed += 1000;
        d.quiz.qms ??= d.quiz.qs.map(() => 0);
        d.quiz.qms[d.quiz.i] = (d.quiz.qms[d.quiz.i] ?? 0) + 1000;
        if (d.quiz.limit && d.quiz.elapsed >= d.quiz.limit * 1000) finishQuiz(d);
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, up]);

  if (!s) return null;
  if (s.done) return <Result onExit={onExit} onRetryMistakes={onRetryMistakes} />;

  const q = s.qs[s.i];
  const pick = s.picks[s.i];
  const answered = pick !== null;
  const reveal = s.instant && answered;
  const last = s.i === s.qs.length - 1;
  const left = s.limit ? s.limit * 1000 - s.elapsed : 0;

  const choose = (k: number) => {
    if (s.instant && answered) return;
    if (s.instant) feedback(isRight(q, k), p.settings.sound);
    up((d) => {
      const z = d.quiz!;
      z.picks[z.i] = !z.instant && z.picks[z.i] === k ? null : k;
      if (z.instant) settleAnswer(d, z.qs[z.i], k, z.mode);
    });
  };
  const go = (n: number) => up((d) => { d.quiz!.i = Math.max(0, Math.min(d.quiz!.qs.length - 1, n)); });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button className="h-btn ghost sm" onClick={onExit}>{t('Save & exit', 'सेव करके बाहर')}</button>
        <button className="h-chip" onClick={() => setPalette((v) => !v)} aria-expanded={palette}>
          {t('Question', 'प्रश्न')} {s.i + 1} / {s.qs.length}
        </button>
        <span className={`h-chip ${s.limit && left < 60000 ? 'on' : ''}`} style={s.limit && left < 60000 ? { color: 'var(--bad)', borderColor: 'var(--bad)', background: 'var(--bad-soft)' } : undefined} role="timer">
          <Clock size={14} /> {s.limit ? fmtClock(left) : fmtClock(s.elapsed)}
        </span>
      </div>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-[var(--hs2)]">
        <div className="h-full rounded-full bg-[var(--acc)] transition-transform duration-300" style={{ transform: `scaleX(${(s.i + (answered ? 1 : 0)) / s.qs.length})`, transformOrigin: 'left' }} />
      </div>

      {palette && (
        <div className="h-card h-rise mb-4 grid grid-cols-8 gap-2 sm:grid-cols-10">
          {s.qs.map((_, k) => {
            const done = s.picks[k] !== null;
            const bg = s.review[k] ? 'var(--warn-soft)' : done ? 'var(--acc-soft)' : 'var(--hs2)';
            return (
              <button key={k} className="grid h-10 place-items-center rounded-lg text-sm font-bold" style={{ background: bg, outline: k === s.i ? '2px solid var(--acc)' : 'none', color: s.review[k] ? 'var(--warn)' : done ? 'var(--acc)' : 'var(--ht2)' }} onClick={() => { go(k); setPalette(false); }} aria-label={`${t('Question', 'प्रश्न')} ${k + 1}`}>
                {k + 1}
              </button>
            );
          })}
        </div>
      )}

      <div key={s.i} className="h-card h-rise">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 text-base font-bold leading-relaxed">
            {q.src && <span className="h-sub mb-1 block text-xs font-semibold">{q.src}</span>}
            <QStem q={q} hi={hi} />
          </div>
          {hasFigure(q.fig) && <Figure id={q.fig!} size={92} />}
        </div>
        {q.expr && <p className="mt-3 rounded-xl bg-[var(--hs2)] p-3 text-center text-xl text-[var(--acc)]"><Fx>{q.expr}</Fx></p>}
        {q.vis && <div className="mt-3 grid place-items-center rounded-xl bg-[var(--hs2)] p-3"><QVis v={q.vis} /></div>}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {q.opts.map((_, k) => {
            const isAns = k === q.ans;
            const isPick = k === pick;
            let style: React.CSSProperties = {};
            if (reveal && isAns) style = { background: 'var(--ok-soft)', borderColor: 'var(--ok)', color: 'var(--ok)' };
            else if (reveal && isPick) style = { background: 'var(--bad-soft)', borderColor: 'var(--bad)', color: 'var(--bad)' };
            else if (!s.instant && isPick) style = { background: 'var(--acc-soft)', borderColor: 'var(--acc)', color: 'var(--acc)' };
            return (
              <button key={k} onClick={() => choose(k)} disabled={reveal} className={`flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--hl)] bg-[var(--hs2)] px-4 py-2 text-left text-base font-semibold transition-transform active:scale-[0.98] ${reveal && isPick && !isAns ? 'h-shake' : ''}`} style={style} aria-pressed={isPick}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-xs font-extrabold">
                  {reveal && isAns ? <Check size={15} /> : reveal && isPick ? <X size={15} /> : 'ABCDE'[k]}
                </span>
                {q.optVis ? <span className="flex flex-1 items-center justify-center py-1"><QVis v={q.optVis[k]} size={110} /></span> : <span className="min-w-0"><QOpt q={q} k={k} hi={hi} /></span>}
              </button>
            );
          })}
        </div>
        {reveal && (
          <div className="h-rise mt-4 rounded-xl p-3 text-sm" style={{ background: isRight(q, pick) ? 'var(--ok-soft)' : 'var(--bad-soft)' }} role="status">
            <p className="font-extrabold" style={{ color: isRight(q, pick) ? 'var(--ok)' : 'var(--bad)' }}>
              {q.drop ? t('This question was dropped in the official key. Everyone gets the marks.', 'यह प्रश्न आधिकारिक उत्तर-कुंजी में रद्द हुआ। सभी को अंक मिलते हैं।') : isRight(q, pick) ? t('Correct!', 'सही!') : t('Not quite.', 'गलत।')}
            </p>
            <p className="mt-1 text-base"><Fx>{hi ? q.exHi : q.exEn}</Fx></p>
            {q.exVis && <div className="mt-2 grid place-items-center"><QVis v={q.exVis} /></div>}
            {!isRight(q, pick) && <WhyPicker q={q} />}
            <ReportButton q={q} />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2">
        {!s.instant && (
          <>
            <button className="h-btn ghost" onClick={() => go(s.i - 1)} disabled={s.i === 0} aria-label={t('Previous', 'पिछला')}><ChevronLeft size={18} /></button>
            <button className="h-btn ghost" onClick={() => up((d) => { d.quiz!.review[d.quiz!.i] = !d.quiz!.review[d.quiz!.i]; })} aria-pressed={s.review[s.i]} style={s.review[s.i] ? { color: 'var(--warn)', borderColor: 'var(--warn)' } : undefined}>
              <Flag size={16} /> <span className="hidden sm:inline">{t('Review', 'रिव्यू')}</span>
            </button>
          </>
        )}
        <span className="flex-1" />
        {last ? (
          <button className="h-btn" onClick={() => up((d) => finishQuiz(d))} disabled={s.instant && !answered}>{t('Finish', 'समाप्त करें')}</button>
        ) : (
          <button className="h-btn" onClick={() => go(s.i + 1)} disabled={s.instant && !answered}>{t('Next', 'अगला')} <ChevronRight size={18} /></button>
        )}
      </div>
      {!s.instant && !last && (
        <button className="mt-3 w-full text-center text-sm font-semibold text-[var(--ht2)] underline" onClick={() => up((d) => finishQuiz(d))}>
          {t('Submit test now', 'टेस्ट अभी जमा करें')}
        </button>
      )}
    </div>
  );
}

function Result({ onExit, onRetryMistakes }: { onExit: () => void; onRetryMistakes: () => void }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const L = hi ? 1 : 0;
  const s = p.quiz!;
  const sc = scoreOf(s);
  const timed = !s.instant;
  const [showAll, setShowAll] = useState(false);
  const { topics, slow } = topicResults(s);
  const secs = sectionResults(s);
  const weakList = topics.filter((x) => x.wrong > 0).slice(0, 4);
  const strongList = topics.filter((x) => x.n >= 2 && x.right === x.n).slice(0, 4);
  const close = () => {
    up((d) => { d.quiz = null; });
    onExit();
  };
  const scoreText = timed ? `${sc.marks}/${sc.outOf}` : `${sc.right}/${s.qs.length}`;
  const pct = Math.round((Math.max(0, sc.marks) / sc.outOf) * 100);
  const prev = p.mocks.filter((m) => m.mode === s.mode).slice(-6, -1);
  const prevAvg = prev.length ? Math.round(prev.reduce((a, m) => a + (Math.max(0, m.marks) / m.outOf) * 100, 0) / prev.length) : null;
  const target = p.target[p.settings.exam];
  const wrongIdx = s.qs.map((_, i) => i).filter((i) => s.picks[i] !== null && !isRight(s.qs[i], s.picks[i]));

  const answerCard = (i: number, withWhy: boolean) => {
    const q = s.qs[i];
    const ok = isRight(q, s.picks[i]);
    return (
      <div key={q.id} className="h-card text-sm">
        <div className="font-bold"><span style={{ color: s.picks[i] === null && !q.drop ? 'var(--ht2)' : ok ? 'var(--ok)' : 'var(--bad)' }}>{i + 1}. {s.picks[i] === null && !q.drop ? '–' : ok ? '✓' : '✗'}</span> <QStem q={q} hi={hi} /></div>
        {q.expr && <p className="mt-1 text-[var(--acc)]"><Fx>{q.expr}</Fx></p>}
        {!q.optVis && (
          <p className="mt-1.5">
            {s.picks[i] !== null && !ok && <span style={{ color: 'var(--bad)' }}>{t('You', 'आप')}: <QOpt q={q} k={s.picks[i]!} hi={hi} /> · </span>}
            {q.ans >= 0 && <span style={{ color: 'var(--ok)' }}>{q.drop ? t('Best answer', 'सबसे उचित उत्तर') : t('Answer', 'उत्तर')}: <QOpt q={q} k={q.ans} hi={hi} /></span>}
            {q.drop && <span className="h-sub block text-xs">{t('Dropped in the official key: marks for everyone.', 'आधिकारिक कुंजी में रद्द: सभी को अंक।')}</span>}
          </p>
        )}
        <p className="mt-1 text-[var(--ht2)]"><Fx>{hi ? q.exHi : q.exEn}</Fx></p>
        {withWhy && !ok && s.picks[i] !== null && <WhyPicker q={q} />}
        <ReportButton q={q} />
      </div>
    );
  };

  // A timed test opens on the answers first: going through mistakes is where the marks come from.
  if (timed && !s.seen) {
    const list = wrongIdx.length ? wrongIdx : [];
    return (
      <div className="mx-auto max-w-2xl" data-review-first>
        <div className="h-card h-pop mb-3">
          <p className="h-label h-acc">{s.title[L]}</p>
          <h2 className="mt-1 text-xl font-extrabold">{t('First, go through your mistakes', 'पहले अपनी गलतियाँ देखें')}</h2>
          <p className="h-sub mt-1">{list.length ? t(`${list.length} wrong answers. Read each one and tap why it went wrong. Then see your score.`, `${list.length} गलत उत्तर। हर एक पढ़ें और बताएँ गलती क्यों हुई। फिर अपना स्कोर देखें।`) : t('No wrong answers in this test. Well done!', 'इस टेस्ट में कोई गलत उत्तर नहीं। शाबाश!')}</p>
        </div>
        <div className="grid gap-2">{list.map((i) => answerCard(i, true))}</div>
        <button className="h-btn mt-4 w-full" onClick={() => up((d) => { if (d.quiz) d.quiz.seen = true; })} data-see-score>{t('See my score and analysis', 'मेरा स्कोर और विश्लेषण देखें')}</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {sc.acc >= 0.8 && sc.right >= 4 && <Confetti />}
      <div className="h-card h-pop text-center">
        <p className="h-label">{s.title[L]}</p>
        <div className="my-4 flex justify-center">
          <Ring value={sc.right / s.qs.length} size={132} stroke={12}>
            <span className="text-2xl">{scoreText}</span>
          </Ring>
        </div>
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="h-card-2"><p className="text-lg font-extrabold" style={{ color: 'var(--ok)' }}>{sc.right}</p><p className="h-sub text-xs">{t('Right', 'सही')}</p></div>
          <div className="h-card-2"><p className="text-lg font-extrabold" style={{ color: 'var(--bad)' }}>{sc.wrong}</p><p className="h-sub text-xs">{t('Wrong', 'गलत')}</p></div>
          <div className="h-card-2"><p className="text-lg font-extrabold">{timed ? sc.skipped : fmtClock(s.elapsed / s.qs.length)}</p><p className="h-sub text-xs">{timed ? t('Skipped', 'छोड़े') : t('per question', 'प्रति प्रश्न')}</p></div>
        </div>
        <p className="h-sub mt-3">
          {t(`Accuracy ${Math.round(sc.acc * 100)}% · Time ${fmtClock(s.elapsed)}`, `शुद्धता ${Math.round(sc.acc * 100)}% · समय ${fmtClock(s.elapsed)}`)}
          {timed && ` · ${fmtClock(s.elapsed / s.qs.length)} ${t('per question', 'प्रति प्रश्न')}`}
        </p>
        {timed && (prevAvg !== null || target) && (
          <p className="mt-2 text-sm font-semibold">
            {t(`This test: ${pct}%`, `यह टेस्ट: ${pct}%`)}
            {prevAvg !== null && <span style={{ color: pct >= prevAvg ? 'var(--ok)' : 'var(--bad)' }}> · {t(`your last ${prev.length}: ${prevAvg}%`, `पिछले ${prev.length}: ${prevAvg}%`)}</span>}
            {target ? <span className="h-acc"> · {t(`target ${target}%`, `लक्ष्य ${target}%`)}{pct < target ? t(` (${target - pct} to go)`, ` (${target - pct} बाकी)`) : ' ✓'}</span> : null}
          </p>
        )}
      </div>

      {timed && secs.length > 1 && (
        <div className="h-card mt-3" data-sections>
          <p className="mb-2 font-extrabold">{t('Section-wise report', 'खंडवार रिपोर्ट')}</p>
          <div className="grid gap-2">
            {secs.map((x) => {
              const acc = x.right + x.wrong ? Math.round((x.right / (x.right + x.wrong)) * 100) : 0;
              return (
                <div key={x.en} className="h-card-2">
                  <div className="flex items-center justify-between gap-2 text-sm font-bold"><span className="min-w-0 truncate">{hi ? x.hi : x.en}</span><span className="shrink-0">{x.marks}/{x.outOf}</span></div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--hl)]"><div className="h-full rounded-full" style={{ width: `${(x.right / x.n) * 100}%`, background: acc >= 70 ? 'var(--ok)' : acc >= 40 ? 'var(--warn)' : 'var(--bad)' }} /></div>
                  <p className="h-sub mt-1 text-xs">{t(`${x.right} right · ${x.wrong} wrong · ${x.skipped} skipped · accuracy ${acc}% · time ${fmtClock(x.ms)}`, `${x.right} सही · ${x.wrong} गलत · ${x.skipped} छोड़े · शुद्धता ${acc}% · समय ${fmtClock(x.ms)}`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(weakList.length > 0 || strongList.length > 0 || slow.length > 0) && (
        <div className="h-card mt-3 text-left">
          {weakList.length > 0 && (<>
            <p className="h-label mb-2">{t('Weak topics in this test', 'इस टेस्ट के कमज़ोर टॉपिक')}</p>
            <div className="mb-3 flex flex-wrap gap-2">{weakList.map((x) => <span key={x.ch} className="h-chip" style={{ color: 'var(--bad)' }}>{topicName(x.ch, hi)} · {x.right}/{x.n}</span>)}</div>
          </>)}
          {strongList.length > 0 && (<>
            <p className="h-label mb-2">{t('Strong topics', 'मज़बूत टॉपिक')}</p>
            <div className="mb-3 flex flex-wrap gap-2">{strongList.map((x) => <span key={x.ch} className="h-chip" style={{ color: 'var(--ok)' }}>{topicName(x.ch, hi)} · {x.right}/{x.n}</span>)}</div>
          </>)}
          {timed && slow.length > 0 && (<>
            <p className="h-label mb-2">{t('Slowest questions', 'सबसे धीमे प्रश्न')}</p>
            <div className="flex flex-wrap gap-2">{slow.map((x) => <span key={x.i} className="h-chip" style={{ color: s.picks[x.i] === s.qs[x.i].ans ? 'var(--ht)' : 'var(--warn)' }}>Q{x.i + 1} · {fmtClock(x.ms)}</span>)}</div>
            <p className="h-sub mt-2 text-xs">{t(`Your average was ${fmtClock(s.elapsed / s.qs.length)} per question. In ${examOf(p.settings.exam).en} you get about ${fmtClock((examOf(p.settings.exam).minutes * 60000) / examOf(p.settings.exam).sections.reduce((a, x) => a + x.n, 0))}.`, `आपका औसत ${fmtClock(s.elapsed / s.qs.length)} प्रति प्रश्न रहा। ${examOf(p.settings.exam).hi} में लगभग ${fmtClock((examOf(p.settings.exam).minutes * 60000) / examOf(p.settings.exam).sections.reduce((a, x) => a + x.n, 0))} मिलते हैं।`)}</p>
          </>)}
        </div>
      )}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {sc.wrong > 0 && <button className="h-btn" onClick={() => { up((d) => { d.quiz = null; }); onRetryMistakes(); }}>{t('Retry my mistakes', 'मेरी गलतियाँ दोहराएँ')}</button>}
        <button className="h-btn ghost" onClick={() => void shareScoreCard({ name: p.name, title: s.title[L], score: scoreText, line: `${Math.round(sc.acc * 100)}% · ${fmtClock(s.elapsed)}` })}>
          <Share2 size={16} /> {t('Share score card', 'स्कोर कार्ड शेयर करें')}
        </button>
        <button className="h-btn ghost" onClick={() => setShowAll((v) => !v)}>{t('See all answers', 'सभी उत्तर देखें')}</button>
        <button className="h-btn ghost" onClick={close}>{t('Done', 'ठीक है')}</button>
      </div>
      {showAll && <div className="mt-3 grid gap-2">{s.qs.map((_, i) => answerCard(i, true))}</div>}
    </div>
  );
}
