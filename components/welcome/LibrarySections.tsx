'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { Armchair, BatteryCharging, Cctv, Check, ChevronDown, Droplets, MapPin, MessageCircle, Phone, PlugZap, Quote, Snowflake, Sparkles, VolumeX, Wifi, X } from 'lucide-react';
import { LIBRARY, type Story } from '@/content/library';
import { useAppLang } from '@/components/LangDom';
import { factQ } from '@/lib/hub/questions';
import { reasoningQ } from '@/lib/hub/reasoning';
import { makeRng, newSeed } from '@/lib/hub/rng';
import type { Question } from '@/lib/hub/types';

type T = readonly [string, string];
const EASE = [0.2, 0.8, 0.2, 1] as const;
const ICONS = { snow: Snowflake, wifi: Wifi, seat: Armchair, plug: PlugZap, quiet: VolumeX, cam: Cctv, water: Droplets, power: BatteryCharging } as const;

function useL() {
  const lang = useAppLang();
  return (t: T | string) => (typeof t === 'string' ? t : t[lang === 'hi' ? 1 : 0]);
}

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-70px' }} transition={{ duration: 0.7, delay, ease: EASE }} className={className}>
      {children}
    </motion.div>
  );
}

function Heading({ id, kicker, title, sub }: { id: string; kicker: string; title: string; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-[760px] px-5 text-center">
      <p className="text-[12px] font-bold tracking-[0.18em] text-[#9AFF01] uppercase">{kicker}</p>
      <h2 id={id} className="mt-3 text-[30px] leading-[1.1] font-bold tracking-[-0.02em] text-balance sm:text-[40px]">{title}</h2>
      {sub ? <p className="mt-4 text-[16px] leading-relaxed text-white/65">{sub}</p> : null}
    </Reveal>
  );
}

const waLink = (text: string) => `https://wa.me/${LIBRARY.whatsapp}?text=${encodeURIComponent(text)}`;

/** Shown while content/library.ts still holds sample details. */
export function SampleBar() {
  const L = useL();
  if (!LIBRARY.sample) return null;
  return (
    <p data-no-i18n className="bg-[#9AFF01] py-2 pr-32 pl-4 text-left text-[12.5px] font-semibold text-black sm:px-36 sm:text-center">
      {L(['Preview with sample content: the numbers, fees, address and student cards below are placeholders. Edit content/library.ts.', 'सैंपल सामग्री के साथ प्रीव्यू: नीचे दिए आँकड़े, शुल्क, पता और विद्यार्थी कार्ड केवल नमूने हैं। content/library.ts में बदलें।'])}
    </p>
  );
}

/* ───────────────────────── numbers that count up ───────────────────────── */
function Count({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      queueMicrotask(() => setV(to));
      return;
    }
    const c = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref} className="tabular-nums">{v}{suffix}</span>;
}

export function ProofStrip() {
  const L = useL();
  return (
    <section aria-label={L(['Library in numbers', 'आँकड़ों में लाइब्रेरी'])} className="mx-auto -mt-10 w-full max-w-[1100px] px-5 sm:-mt-16">
      <Reveal className="l4s-glass grid grid-cols-2 gap-y-6 rounded-[26px] px-4 py-7 sm:grid-cols-4">
        {LIBRARY.stats.map((s) => (
          <div key={s.label[0]} className="text-center">
            <p className="font-display text-[38px] leading-none font-bold text-[#9AFF01] sm:text-[46px]"><Count to={s.value} suffix={s.suffix} /></p>
            <p className="mt-2 text-[13px] text-white/60">{L(s.label)}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ───────────────────────── facilities ───────────────────────── */
export function InsideLibrary() {
  const L = useL();
  const reduce = useReducedMotion() ?? false;
  return (
    <section aria-labelledby="inside-title" className="mx-auto w-full max-w-[1200px]">
      <Heading id="inside-title" kicker={L(['Inside the library', 'लाइब्रेरी के अंदर'])} title={L(['Everything you need to sit longer and study better', 'ज़्यादा देर बैठने और बेहतर पढ़ने के लिए सब कुछ'])} />
      <div className="mt-10 grid grid-cols-2 gap-3 px-5 sm:gap-4 lg:grid-cols-4">
        {LIBRARY.facilities.map((f, i) => {
          const Icon = ICONS[f.icon as keyof typeof ICONS];
          return (
            <motion.article key={f.title[0]} initial={{ opacity: 0, y: reduce ? 0 : 22, scale: reduce ? 1 : 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.55, delay: (i % 4) * 0.07, ease: EASE }} className="l4s-card !p-4 sm:!p-6">
              <span className="grid size-11 place-items-center rounded-2xl bg-[#9AFF01]/12 text-[#9AFF01]"><Icon className="size-5" strokeWidth={2} aria-hidden /></span>
              <h3 className="mt-4 text-[15px] leading-snug font-bold sm:text-[17px]">{L(f.title)}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/60 sm:text-[14px]">{L(f.text)}</p>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

/* ───────────────────────── a day at L4S (scroll story) ───────────────────────── */
const SKY = ['linear-gradient(180deg,#0b1026 0%,#3b2a55 55%,#f59e6b 100%)', 'linear-gradient(180deg,#0d2b52 0%,#2f74b8 60%,#bfe4ff 100%)', 'linear-gradient(180deg,#113a63 0%,#3d8ccc 55%,#ffe7a8 100%)', 'linear-gradient(180deg,#140b2e 0%,#4a1f5c 60%,#c2410c 100%)', 'linear-gradient(180deg,#02030a 0%,#0a1230 70%,#111a3d 100%)'];
const LIT = [0.3, 1, 0.85, 0.9, 0.45];
const HOURS = [5, 10, 14, 20, 25];

export function DayStory() {
  const L = useL();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const n = LIBRARY.day.length;
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setI(Math.min(n - 1, Math.floor(v * n)));
    setP(v);
  });
  const hour = HOURS[0] + (HOURS[n - 1] - HOURS[0]) * p;
  const moment = LIBRARY.day[i];
  const lamps = 24;

  return (
    <section aria-labelledby="day-title" ref={ref} style={{ height: `${n * 75}vh` }} className="relative">
      <div className="sticky top-0 flex h-[100dvh] flex-col items-center justify-center overflow-hidden px-5">
        {SKY.map((bg, k) => (
          <div key={k} aria-hidden className="absolute inset-0 transition-opacity duration-700" style={{ background: bg, opacity: k === i ? 0.55 : 0 }} />
        ))}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-transparent to-[#0A0A0A]" />

        <div className="relative z-10 flex w-full max-w-[900px] flex-col items-center text-center">
          <p className="text-[12px] font-bold tracking-[0.18em] text-[#9AFF01] uppercase">{L(['A day at L4S', 'L4S में एक दिन'])}</p>
          <h2 id="day-title" className="sr-only">{L(['A day at Learn 4 Success', 'Learn 4 Success में एक दिन'])}</h2>

          {/* clock */}
          <svg viewBox="0 0 100 100" className="mt-5 size-24 sm:size-28" aria-hidden>
            <circle cx="50" cy="50" r="46" fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            {Array.from({ length: 12 }, (_, k) => {
              const a = (k * 30 * Math.PI) / 180;
              return <line key={k} x1={50 + 39 * Math.sin(a)} y1={50 - 39 * Math.cos(a)} x2={50 + 44 * Math.sin(a)} y2={50 - 44 * Math.cos(a)} stroke="rgba(255,255,255,0.6)" strokeWidth={k % 3 === 0 ? 2.4 : 1} />;
            })}
            <line x1="50" y1="50" x2="50" y2="26" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${(hour % 12) * 30} 50 50)`} />
            <line x1="50" y1="50" x2="50" y2="14" stroke="#9AFF01" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${(hour * 360) % 360} 50 50)`} />
            <circle cx="50" cy="50" r="3" fill="#fff" />
          </svg>

          <div key={i} className="mt-6 min-h-[190px] sm:min-h-[170px]">
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="font-display text-[44px] leading-none font-bold tracking-tight text-[#9AFF01] sm:text-[64px]">{moment.time}</motion.p>
            <motion.h3 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06, ease: EASE }} className="mt-3 text-[24px] leading-tight font-bold text-balance sm:text-[32px]">{L(moment.title)}</motion.h3>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.12, ease: EASE }} className="mx-auto mt-3 max-w-[560px] text-[15px] leading-relaxed text-white/75 sm:text-[17px]">{L(moment.text)}</motion.p>
          </div>

          {/* desk lamps: more are lit when the hall is fuller */}
          <div className="mt-6 grid grid-cols-12 gap-1.5 sm:gap-2" aria-hidden>
            {Array.from({ length: lamps }, (_, k) => {
              const on = ((k * 7) % lamps) / lamps < LIT[i];
              return <span key={k} className="size-3 rounded-[4px] transition-all duration-500 sm:size-3.5" style={{ background: on ? '#9AFF01' : 'rgba(255,255,255,0.12)', boxShadow: on ? '0 0 12px rgba(154,255,1,0.7)' : 'none', transitionDelay: `${(k % 12) * 25}ms` }} />;
            })}
          </div>
          <p className="mt-3 text-[12px] text-white/50">{L(['Desks in use', 'उपयोग में डेस्क'])}</p>

          <div className="mt-6 flex gap-2" role="list" aria-label={L(['Time of day', 'दिन का समय'])}>
            {LIBRARY.day.map((d, k) => (
              <span key={d.time} role="listitem" className="h-1.5 rounded-full transition-all duration-500" style={{ width: k === i ? 34 : 12, background: k <= i ? '#9AFF01' : 'rgba(255,255,255,0.2)' }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── student stories ───────────────────────── */
const AVATAR_BG = ['#9AFF01', '#38bdf8', '#f472b6', '#fbbf24', '#a78bfa', '#fb923c'];

function Avatar({ story, index }: { story: Story; index: number }) {
  if (story.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={story.photo} alt="" className="size-16 rounded-2xl object-cover" loading="lazy" />;
  }
  const c = AVATAR_BG[index % AVATAR_BG.length];
  return (
    <svg viewBox="0 0 64 64" className="size-16 rounded-2xl" aria-hidden>
      <rect width="64" height="64" fill={c} opacity="0.18" />
      <circle cx="32" cy="25" r="11" fill={c} />
      <path d="M10 62c2-15 11-22 22-22s20 7 22 22z" fill={c} />
    </svg>
  );
}

function StoryCard({ story, index }: { story: Story; index: number }) {
  const L = useL();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  return (
    <article ref={ref} className="l4s-idcard" data-story={story.sample ? 'sample' : 'real'}>
      <div className="mt-2 flex items-center gap-3">
        <Avatar story={story} index={index} />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold">{story.name}</p>
          <p className="text-[11px] tracking-[0.12em] text-white/45 uppercase">{L(['L4S student', 'L4S विद्यार्थी'])}</p>
        </div>
      </div>
      {inView ? (
        <span className="l4s-stamp in" style={{ color: story.sample ? '#fbbf24' : '#9AFF01', animationDelay: `${150 + (index % 4) * 90}ms` }}>
          {story.sample ? 'SAMPLE' : L(['SELECTED', 'चयनित'])}
        </span>
      ) : null}
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#9AFF01]/12 px-3 py-1 text-[12.5px] font-bold text-[#9AFF01]">
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
        {L(['Cleared', 'उत्तीर्ण'])} {story.exam} {story.year}
      </p>
      <p className="mt-3 flex gap-2 text-[13.5px] leading-relaxed text-white/75">
        <Quote className="mt-0.5 size-4 shrink-0 text-white/30" aria-hidden />
        {L(story.quote)}
      </p>
    </article>
  );
}

/** A row that drifts slowly by itself, pauses the moment it is touched, and can always be swiped by hand. */
function DriftRow({ children, reverse = false }: { children: React.ReactNode; reverse?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let raf = 0;
    let pausedUntil = 0;
    let visible = false;
    let pos = reverse ? el.scrollWidth / 2 : 0;
    el.scrollLeft = pos;
    const pause = (ms: number) => {
      pausedUntil = performance.now() + ms;
    };
    const hold = () => pause(1e9);
    const release = () => pause(2500);
    const tick = (t: number) => {
      if (visible && t > pausedUntil) {
        const half = el.scrollWidth / 2;
        pos += reverse ? -0.45 : 0.45;
        if (pos >= half) pos -= half;
        if (pos < 0) pos += half;
        el.scrollLeft = pos;
      } else pos = el.scrollLeft;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    el.addEventListener('pointerenter', hold);
    el.addEventListener('pointerleave', release);
    el.addEventListener('touchstart', hold, { passive: true });
    el.addEventListener('touchend', release);
    el.addEventListener('focusin', hold);
    el.addEventListener('focusout', release);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointerenter', hold);
      el.removeEventListener('pointerleave', release);
      el.removeEventListener('touchstart', hold);
      el.removeEventListener('touchend', release);
      el.removeEventListener('focusin', hold);
      el.removeEventListener('focusout', release);
    };
  }, [reduce, reverse]);
  return <div ref={ref} className="l4s-scroller" tabIndex={0}>{children}</div>;
}

export function Stories() {
  const L = useL();
  // sample cards are shown only while the whole page is in sample mode
  const stories = LIBRARY.stories.filter((s) => (LIBRARY.sample ? true : !s.sample));
  if (stories.length === 0) return null;
  const half = Math.ceil(stories.length / 2);
  const rows = stories.length >= 8 ? [stories.slice(0, half), stories.slice(half)] : [stories];
  const anySample = stories.some((s) => s.sample);
  return (
    <section aria-labelledby="stories-title" className="w-full" data-section="stories">
      <Heading id="stories-title" kicker={L(['Student stories', 'विद्यार्थियों की कहानियाँ'])} title={L(['They sat here. Then they got selected.', 'वे यहीं बैठे थे। फिर उनका चयन हुआ।'])} sub={anySample ? L(['Sample cards are shown here. Your real students, with their photo and exam, will appear in this wall.', 'यहाँ सैंपल कार्ड दिखाए गए हैं। आपके असली विद्यार्थी, उनकी फ़ोटो और परीक्षा के साथ, इसी दीवार पर दिखेंगे।']) : undefined} />
      <div className="mt-10 grid gap-2">
        {rows.map((row, r) => (
          <DriftRow key={r} reverse={r === 1}>
            {[...row, ...row].map((s, k) => <StoryCard key={`${s.name}-${k}`} story={s} index={(k % row.length) + r * half} />)}
          </DriftRow>
        ))}
      </div>
      <p className="mt-2 text-center text-[12px] text-white/40">{L(['Swipe to see more. The row pauses when you touch it.', 'और देखने के लिए स्वाइप करें। छूने पर पंक्ति रुक जाती है।'])}</p>
    </section>
  );
}

/* ───────────────────────── try a question on the home page ───────────────────────── */
function nextQuestion(seed: number): Question {
  const rng = makeRng(seed);
  return rng() < 0.6 ? reasoningQ(rng, ['series', 'analogy', 'odd', 'coding', 'ranking', 'calendar']) : { ...factQ(rng), ch: 'speed' };
}

export function TryIt() {
  const L = useL();
  const lang = useAppLang();
  const [seed, setSeed] = useState(20261116);
  const q = useMemo(() => nextQuestion(seed), [seed]);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const opts = lang === 'hi' && q.optsHi ? q.optsHi : q.opts;
  const choose = (k: number) => {
    if (pick !== null) return;
    setPick(k);
    setScore((s) => ({ right: s.right + (k === q.ans ? 1 : 0), total: s.total + 1 }));
  };
  return (
    <section aria-labelledby="try-title" className="mx-auto w-full max-w-[1200px]">
      <Heading id="try-title" kicker={L(['Free Study Hub', 'निःशुल्क Study Hub'])} title={L(['Try one question right now', 'अभी एक प्रश्न आज़माएँ'])} sub={L(['Formulas, reasoning, GK, Hindi and speed maths, with visual games. Free for every student.', 'सूत्र, रीज़निंग, सामान्य ज्ञान, हिंदी और स्पीड मैथ्स, विज़ुअल खेलों के साथ। हर विद्यार्थी के लिए निःशुल्क।'])} />
      <Reveal className="mx-auto mt-10 max-w-[640px] px-5">
        <div className="l4s-glass rounded-[26px] p-5 sm:p-7" data-try>
          <div className="flex items-center justify-between text-[12px] font-bold tracking-[0.12em] text-white/50 uppercase">
            <span className="flex items-center gap-1.5 text-[#9AFF01]"><Sparkles className="size-4" aria-hidden /> {L(['Quick challenge', 'झटपट चुनौती'])}</span>
            <span aria-live="polite">{score.right} / {score.total}</span>
          </div>
          <p key={seed} className="mt-4 text-[18px] leading-snug font-bold sm:text-[20px]">{lang === 'hi' ? q.hi : q.en}</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {opts.map((o, k) => {
              const show = pick !== null;
              const right = show && k === q.ans;
              const wrong = show && k === pick && k !== q.ans;
              return (
                <button key={k} type="button" onClick={() => choose(k)} disabled={show} className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-3 text-[16px] font-bold transition-transform active:scale-[0.97]" style={{ background: right ? 'rgba(154,255,1,0.16)' : wrong ? 'rgba(248,113,113,0.16)' : 'rgba(255,255,255,0.07)', boxShadow: `inset 0 0 0 1.5px ${right ? '#9AFF01' : wrong ? '#f87171' : 'rgba(255,255,255,0.12)'}`, color: right ? '#9AFF01' : wrong ? '#fca5a5' : '#fff' }}>
                  {right ? <Check className="size-4" strokeWidth={3} aria-hidden /> : wrong ? <X className="size-4" strokeWidth={3} aria-hidden /> : null}
                  {o}
                </button>
              );
            })}
          </div>
          {pick !== null ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4" role="status">
              <p className="text-[14px] leading-relaxed text-white/75"><span className="font-bold" style={{ color: pick === q.ans ? '#9AFF01' : '#fca5a5' }}>{pick === q.ans ? L(['Correct!', 'सही!']) : L(['Not quite.', 'गलत।'])}</span> {lang === 'hi' ? q.exHi : q.exEn}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button type="button" className="l4s-ghost" onClick={() => { setSeed(newSeed()); setPick(null); }}>{L(['Another question', 'एक और प्रश्न'])}</button>
                <Link href="/home/" className="l4s-cta !min-h-[46px] !px-5 !text-[15px]">{L(['Open Study Hub', 'स्टडी हब खोलें'])}</Link>
              </div>
            </motion.div>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── plans ───────────────────────── */
export function Plans() {
  const L = useL();
  return (
    <section aria-labelledby="plans-title" className="mx-auto w-full max-w-[1200px]">
      <Heading id="plans-title" kicker={L(['Plans and timings', 'प्लान और समय'])} title={L(['Pick the shift that fits your day', 'अपने दिन के अनुसार शिफ़्ट चुनें'])} />
      <div className="mt-10 grid gap-4 px-5 md:grid-cols-3">
        {LIBRARY.plans.map((p, i) => (
          <Reveal key={p.name[0]} delay={i * 0.08}>
            <article className="l4s-card relative h-full" style={p.best ? { boxShadow: 'inset 0 0 0 1.5px #9AFF01, 0 0 50px -14px rgba(154,255,1,0.5)' } : undefined}>
              {p.best ? <span className="absolute -top-3 left-6 rounded-full bg-[#9AFF01] px-3 py-1 text-[11px] font-extrabold tracking-wide text-black uppercase">{L(['Most chosen', 'सबसे लोकप्रिय'])}</span> : null}
              <h3 className="text-[19px] font-bold">{L(p.name)}</h3>
              <p className="mt-1 text-[13px] text-white/55">{L(p.time)}</p>
              <p className="mt-5 font-display text-[40px] leading-none font-bold">{p.price}<span className="ml-2 text-[13px] font-medium text-white/50">{L(p.per)}</span></p>
              <ul className="mt-5 grid gap-2.5 text-[14px] text-white/80">
                {p.points.map((pt) => <li key={pt[0]} className="flex items-center gap-2.5"><Check className="size-4 shrink-0 text-[#9AFF01]" strokeWidth={3} aria-hidden />{L(pt)}</li>)}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── find us ───────────────────────── */
export function FindUs() {
  const L = useL();
  const hasContact = LIBRARY.whatsapp || LIBRARY.phone || LIBRARY.mapsUrl;
  return (
    <section aria-labelledby="find-title" id="find-us" className="mx-auto w-full max-w-[900px] px-5">
      <Reveal className="l4s-glass rounded-[28px] p-6 text-center sm:p-10">
        <p className="text-[12px] font-bold tracking-[0.18em] text-[#9AFF01] uppercase">{L(['Visit us', 'हमसे मिलें'])}</p>
        <h2 id="find-title" className="mt-3 text-[28px] leading-tight font-bold tracking-[-0.02em] text-balance sm:text-[36px]">{L(['Come and see your seat', 'आइए, अपनी सीट देखिए'])}</h2>
        <p className="mx-auto mt-4 flex max-w-[520px] items-start justify-center gap-2 text-[15px] leading-relaxed text-white/70"><MapPin className="mt-0.5 size-5 shrink-0 text-[#9AFF01]" aria-hidden />{L(LIBRARY.address)}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {LIBRARY.whatsapp ? <a className="l4s-cta" href={waLink('Hello, I want to know about a seat at Learn 4 Success Library.')} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-5" aria-hidden />{L(['Book a seat on WhatsApp', 'WhatsApp पर सीट बुक करें'])}</a> : null}
          {LIBRARY.phone ? <a className="l4s-ghost" href={`tel:${LIBRARY.phone}`}><Phone className="size-4" aria-hidden />{LIBRARY.phone}</a> : null}
          {LIBRARY.mapsUrl ? <a className="l4s-ghost" href={LIBRARY.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin className="size-4" aria-hidden />{L(['Open in Google Maps', 'Google Maps में खोलें'])}</a> : null}
        </div>
        {!hasContact ? <p className="mt-2 text-[12.5px] text-white/45">{L(['WhatsApp, call and map buttons appear here when you add your number and map link.', 'नंबर और मैप लिंक जोड़ने पर WhatsApp, कॉल और मैप के बटन यहाँ दिखेंगे।'])}</p> : null}
      </Reveal>
    </section>
  );
}

/* ───────────────────────── questions ───────────────────────── */
export function Faq() {
  const L = useL();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section aria-labelledby="faq-title" className="mx-auto w-full max-w-[820px]">
      <Heading id="faq-title" kicker={L(['Questions', 'प्रश्न'])} title={L(['Before you join', 'जुड़ने से पहले'])} />
      <div className="mt-8 grid gap-2.5 px-5">
        {LIBRARY.faq.map((f, i) => (
          <Reveal key={f.q[0]} delay={i * 0.04}>
            <div className="rounded-2xl bg-white/[0.05] ring-1 ring-white/10">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 text-left text-[15.5px] font-semibold">
                {L(f.q)}
                <ChevronDown className={`size-5 shrink-0 text-[#9AFF01] transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              <motion.div initial={false} animate={{ height: open === i ? 'auto' : 0, opacity: open === i ? 1 : 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-white/70">{L(f.a)}</p>
              </motion.div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
