'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { BookOpen, CalendarClock, ChartNoAxesColumn, ClipboardCheck, Gamepad2, House, IdCard, Info, NotebookText, LibraryBig, ListTodo, Lock, Menu, Plus, Settings, Zap } from 'lucide-react';
import { BRAND, STUDIO_PATH } from '@/lib/brand';
import { withBase } from '@/lib/base';
import { PROFILE_COLORS, useHub, useT } from '@/lib/hub/store';
import type { Lang } from '@/lib/hub/types';
import { rollTasks } from '@/lib/hub/tasks';
import { completePhase } from '@/lib/hub/timer';
import { EXAMS, examOf, subjectOf } from '@/lib/hub/exams';

const SUBJECT_NAME = (id: string): [string, string] => { const s = subjectOf(id); return s ? [s.en, s.hi] : [id, id]; };
import { chime } from '@/lib/hub/sound';
import { useOnline } from '@/lib/hub/offline';
import { dayKey } from '@/lib/hub/dates';
import { getLang, setLang } from '@/lib/lang';
import { Modal, ToastHost, toast } from './ui';

const NAV = [
  { href: '/home/', en: 'Home', hi: 'होम', icon: House, main: true },
  { href: '/subjects/', en: 'Subjects', hi: 'विषय', icon: LibraryBig, main: true },
  { href: '/practice/', en: 'Practice', hi: 'अभ्यास', icon: Gamepad2, main: true },
  { href: '/todo/', en: 'To-Do', hi: 'टू-डू', icon: ListTodo, main: true },
  { href: '/progress/', en: 'Progress', hi: 'प्रगति', icon: ChartNoAxesColumn, main: true },
  { href: '/tests/', en: 'Test series', hi: 'टेस्ट सीरीज़', icon: ClipboardCheck, main: false },
  { href: '/notes/', en: 'Hindi notes', hi: 'हिंदी नोट्स', icon: NotebookText, main: false },
  { href: '/formulas/', en: 'Formulas', hi: 'सूत्र', icon: BookOpen, main: false },
  { href: '/speed/', en: 'Speed maths', hi: 'स्पीड मैथ्स', icon: Zap, main: false },
  { href: '/member/', en: 'My library card', hi: 'मेरा लाइब्रेरी कार्ड', icon: IdCard, main: false },
  { href: STUDIO_PATH, en: 'Timetable Studio', hi: 'टाइमटेबल स्टूडियो', icon: CalendarClock, main: false },
  { href: '/about/', en: 'About and privacy', hi: 'परिचय और गोपनीयता', icon: Info, main: false },
  { href: '/settings/', en: 'Settings', hi: 'सेटिंग्स', icon: Settings, main: false },
];

export function HubShell({ children }: { children: ReactNode }) {
  const hydrated = useHub((s) => s.hydrated);
  const profiles = useHub((s) => s.profiles);
  const activeId = useHub((s) => s.activeId);
  const unlocked = useHub((s) => s.unlocked);
  const p = profiles[activeId];
  const t = useT();
  const path = usePathname();
  const [picker, setPicker] = useState(false);
  const [more, setMore] = useState(false);
  const online = useOnline();

  // load saved data once, and keep several tabs in sync
  useEffect(() => {
    void useHub.persist.rehydrate();
    void navigator.storage?.persist?.().catch(() => {});
    const onStorage = (e: StorageEvent) => {
      if (e.key === useHub.persist.getOptions().name) void useHub.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register(withBase('/sw.js')).catch(() => {});
    }
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const theme = p?.settings.theme ?? 'dark';
  const text = p?.settings.text ?? 1;
  const lang = p?.settings.lang ?? 'en';
  const hasProfile = !!p;
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = ['93.75%', '100%', '112.5%'][text];
    root.lang = lang;
    if (hasProfile) setLang(lang);
    document.body.style.background = theme === 'light' ? '#f4f6ee' : '#0a0a0a';
    return () => {
      root.style.fontSize = '';
      root.lang = 'en';
      document.body.style.background = '';
    };
  }, [theme, text, lang, hasProfile]);

  // once a day: carry unfinished tasks over. Every second: finish the focus timer phase when its time is up.
  const pid = p?.id;
  useEffect(() => {
    if (!pid) return;
    const tick = () => {
      const st = useHub.getState();
      const cur = st.profiles[st.activeId];
      if (!cur) return;
      if (cur.lastCarry !== dayKey()) st.up((d) => rollTasks(d));
      if (cur.timer.running && Date.now() >= cur.timer.endsAt) {
        let finished: 'focus' | 'break' | null = null;
        st.up((d) => {
          finished = completePhase(d);
        });
        const hi = cur.settings.lang === 'hi';
        if (finished === 'focus') chime(cur.settings.sound);
        if (finished === 'focus') toast(hi ? 'फ़ोकस पूरा! थोड़ा ब्रेक लें, आँखों को आराम दें और पानी पिएँ।' : 'Focus done! Take a short break, rest your eyes and drink water.');
        if (finished === 'break') toast(hi ? 'ब्रेक खत्म। अगला फ़ोकस शुरू करें।' : 'Break over. Start the next focus round.');
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [pid]);

  const cls = `hub ${theme === 'light' ? 'light' : ''} ${p?.settings.calm ? 'calm' : ''}`;

  if (!hydrated) {
    return (
      <div className="hub grid place-items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BRAND.seal} alt="" width={96} height={96} className="animate-pulse opacity-80" />
      </div>
    );
  }
  if (!p) return <div className={cls}><Onboarding /></div>;
  if (p.pin && !unlocked[p.id]) return <div className={cls}><ProfileGate /></div>;
  if (!p.settings.setup) return <div className={cls}><Setup /></div>;

  const isOn = (href: string) => path === href || path === href.slice(0, -1);

  return (
    <MotionConfig reducedMotion={p.settings.calm ? 'always' : 'user'}>
      <div className={cls}>
        {/* desktop sidebar */}
        <aside className="h-no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[var(--hl)] bg-[var(--hs)] p-4 lg:flex">
          <Link href="/home/" className="mb-6 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BRAND.seal} alt={`${BRAND.name} seal`} width={44} height={44} />
            <div>
              <p className="text-sm font-extrabold leading-tight">{BRAND.name}</p>
              <p className="text-[0.7rem] text-[var(--ht2)]">Study Hub</p>
            </div>
          </Link>
          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isOn(n.href) ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${isOn(n.href) ? 'bg-[var(--acc-soft)] text-[var(--acc)]' : 'text-[var(--ht2)] hover:bg-[var(--hs2)]'}`}>
                <n.icon size={18} />
                {t(n.en, n.hi)}
              </Link>
            ))}
          </nav>
          <div className="mb-2"><LangButton wide /></div>
          <button onClick={() => setPicker(true)} className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-left text-sm font-semibold hover:bg-[var(--hs2)]">
            <Avatar name={p.name} color={p.color} />
            <span className="truncate">{p.name}</span>
          </button>
        </aside>

        {/* mobile header */}
        <header className="h-no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--hl)] bg-[var(--hb)]/90 px-4 py-2.5 backdrop-blur lg:hidden">
          <Link href="/home/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BRAND.seal} alt={`${BRAND.name} seal`} width={38} height={38} />
            <span className="text-sm font-extrabold">Study Hub</span>
          </Link>
          <div className="flex items-center gap-2">
            {!online && <span className="h-chip" style={{ minHeight: 30, padding: '0 8px', fontSize: '0.7rem' }} data-offline-chip>{t('Offline', 'ऑफ़लाइन')}</span>}
            <LangButton />
            <button onClick={() => setPicker(true)} aria-label={t('Switch profile', 'प्रोफ़ाइल बदलें')}>
              <Avatar name={p.name} color={p.color} />
            </button>
            <button onClick={() => setMore(true)} className="grid h-11 w-11 place-items-center rounded-full bg-[var(--hs2)]" aria-label={t('More', 'और')}>
              <Menu size={18} />
            </button>
          </div>
        </header>

        <main key={path} className="h-rise mx-auto w-full max-w-5xl px-4 pb-28 pt-4 lg:ml-60 lg:w-auto lg:max-w-none lg:px-8 lg:pb-10 lg:pt-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>

        {/* mobile bottom tabs */}
        <nav className="h-no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--hl)] bg-[var(--hs)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {NAV.filter((n) => n.main).map((n) => (
            <Link key={n.href} href={n.href} aria-current={isOn(n.href) ? 'page' : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.68rem] font-bold ${isOn(n.href) ? 'text-[var(--acc)]' : 'text-[var(--ht2)]'}`}>
              <n.icon size={20} />
              {t(n.en, n.hi)}
            </Link>
          ))}
        </nav>

        <Modal open={more} onClose={() => setMore(false)} title={t('More', 'और')}>
          <div className="grid gap-2">
            {NAV.filter((n) => !n.main).map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setMore(false)} className="h-card-2 flex min-h-12 items-center gap-3 font-semibold">
                <n.icon size={18} className="h-acc" />
                {t(n.en, n.hi)}
              </Link>
            ))}
          </div>
        </Modal>
        <ProfilePicker open={picker} onClose={() => setPicker(false)} />
        <FocusAsk />
        <ToastHost undoLabel={t('Undo', 'वापस लें')} />
      </div>
    </MotionConfig>
  );
}

/** First-time welcome: choose the exam and a daily target, then start with one small quiz. */
function Setup() {
  const p = useHub((s) => s.profiles[s.activeId]);
  const up = useHub((s) => s.up);
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [step, setStep] = useState(0);
  const goals: [number, string, string][] = [[30, 'Light', 'हल्का'], [60, 'Regular', 'नियमित'], [100, 'Serious', 'गंभीर']];
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 p-6" data-setup>
      <div className="flex justify-center gap-2" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-10 rounded-full" style={{ background: i <= step ? 'var(--acc)' : 'var(--hs2)' }} />)}</div>
      {step === 0 && (
        <div className="h-rise grid gap-3">
          <h1 className="text-2xl font-extrabold">{t(`Welcome, ${p.name}!`, `स्वागत है, ${p.name}!`)}</h1>
          <p className="h-sub">{t('Which exam are you preparing for? The app will show its subjects and test pattern.', 'आप किस परीक्षा की तैयारी कर रहे हैं? ऐप उसके विषय और टेस्ट पैटर्न दिखाएगा।')}</p>
          <div className="grid gap-2">
            {EXAMS.map((e) => (
              <button key={e.id} className={`h-card-2 min-h-12 text-left font-semibold ${p.settings.exam === e.id ? 'outline outline-2 outline-[var(--acc)]' : ''}`} onClick={() => up((d) => { d.settings.exam = e.id; })} data-setup-exam={e.id}>{hi ? e.hi : e.en}</button>
            ))}
          </div>
          <button className="h-btn" onClick={() => setStep(1)} data-setup-next>{t('Next', 'आगे')}</button>
        </div>
      )}
      {step === 1 && (
        <div className="h-rise grid gap-3">
          <h1 className="text-2xl font-extrabold">{t('How many questions a day?', 'रोज़ कितने प्रश्न?')}</h1>
          <p className="h-sub">{t('Pick a target you can keep every day. You can change it later in Settings.', 'ऐसा लक्ष्य चुनें जो आप रोज़ निभा सकें। बाद में सेटिंग्स में बदल सकते हैं।')}</p>
          <div className="grid gap-2">
            {goals.map(([g, en, h]) => (
              <button key={g} className={`h-card-2 flex min-h-14 items-center justify-between font-semibold ${p.settings.goal === g ? 'outline outline-2 outline-[var(--acc)]' : ''}`} onClick={() => up((d) => { d.settings.goal = g; })} data-setup-goal={g}><span>{hi ? h : en}</span><span className="h-acc text-lg font-extrabold">{g}</span></button>
            ))}
          </div>
          <button className="h-btn" onClick={() => setStep(2)} data-setup-next>{t('Next', 'आगे')}</button>
        </div>
      )}
      {step === 2 && (
        <div className="h-rise grid gap-3">
          <h1 className="text-2xl font-extrabold">{t('You are ready', 'आप तैयार हैं')}</h1>
          <ul className="grid gap-2 text-sm font-semibold">
            <li className="h-card-2">🎯 {hi ? examOf(p.settings.exam).hi : examOf(p.settings.exam).en} · {p.settings.goal} {t('questions a day', 'प्रश्न रोज़')}</li>
            <li className="h-card-2">🔥 {t('Do at least 10 questions a day to keep your streak. One missed day a week is forgiven.', 'स्ट्रीक बनाए रखने के लिए रोज़ कम से कम 10 प्रश्न करें। हफ़्ते में एक छूटा दिन माफ़ है।')}</li>
            <li className="h-card-2">💾 {t('Everything is saved on this device after every tap, even if the power goes.', 'हर टैप के बाद सब कुछ इसी डिवाइस पर सेव होता है, बिजली जाने पर भी।')}</li>
          </ul>
          <button className="h-btn" onClick={() => up((d) => { d.settings.setup = true; })} data-setup-done>{t('Open my Study Hub', 'मेरा Study Hub खोलें')}</button>
        </div>
      )}
    </div>
  );
}

/** After a focus round: what did you study? Feeds the weekly study-hours report. */
function FocusAsk() {
  const p = useHub((s) => s.profiles[s.activeId]);
  const up = useHub((s) => s.up);
  const t = useT();
  if (!p) return null;
  const hi = p.settings.lang === 'hi';
  const exam = examOf(p.settings.exam);
  const save = (sub: string) => up((d) => {
    if (sub) d.focus = [...d.focus, { d: dayKey(), min: d.askFocus, sub }].slice(-400);
    d.askFocus = 0;
  });
  return (
    <Modal open={p.askFocus > 0} onClose={() => save('')} title={t(`${p.askFocus} minutes done. What did you study?`, `${p.askFocus} मिनट पूरे। आपने क्या पढ़ा?`)}>
      <div className="grid grid-cols-2 gap-2" data-focus-ask>
        {exam.subjects.map((id) => { const s = SUBJECT_NAME(id); return <button key={id} className="h-card-2 min-h-12 text-sm font-semibold" onClick={() => save(id)}>{hi ? s[1] : s[0]}</button>; })}
        <button className="h-card-2 min-h-12 text-sm font-semibold" onClick={() => save('other')}>{t('Something else', 'कुछ और')}</button>
      </div>
    </Modal>
  );
}

/** One-tap switch between English and Hindi for the whole app. */
function LangButton({ wide }: { wide?: boolean }) {
  const lang = useHub((s) => s.profiles[s.activeId]?.settings.lang ?? 'en');
  const up = useHub((s) => s.up);
  return (
    <div className={`flex overflow-hidden rounded-full border border-[var(--hl)] text-xs font-bold ${wide ? 'w-full' : ''}`} role="group" aria-label="Language / भाषा">
      {(['en', 'hi'] as Lang[]).map((l) => (
        <button key={l} onClick={() => up((d) => { d.settings.lang = l; })} aria-pressed={lang === l} className={`min-h-9 px-3 ${wide ? 'flex-1' : ''}`} style={lang === l ? { background: 'var(--acc)', color: 'var(--acc-ink)' } : { color: 'var(--ht2)' }}>
          {l === 'en' ? 'EN' : 'हिन्दी'}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name, color, size = 36 }: { name: string; color: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-extrabold text-black" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>
      {name.trim().charAt(0).toUpperCase() || 'S'}
    </span>
  );
}

function ProfileForm({ onDone, first }: { onDone?: () => void; first?: boolean }) {
  const add = useHub((s) => s.addProfile);
  const count = useHub((s) => Object.keys(s.profiles).length);
  const [name, setName] = useState('');
  const [lang, setLang] = useState<Lang>(() => getLang());
  const [pin, setPin] = useState('');
  const hi = lang === 'hi';
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        add(name, lang, PROFILE_COLORS[count % PROFILE_COLORS.length], pin.length === 4 ? pin : '');
        onDone?.();
      }}
    >
      <label className="grid gap-1.5">
        <span className="h-label">{hi ? 'आपका नाम' : 'Your name'}</span>
        <input className="h-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoFocus={first} placeholder={hi ? 'जैसे: रवि कुमार' : 'For example: Ravi Kumar'} />
      </label>
      <div className="grid gap-1.5">
        <span className="h-label">{hi ? 'भाषा' : 'Language'}</span>
        <div className="flex gap-2">
          {(['en', 'hi'] as Lang[]).map((l) => (
            <button type="button" key={l} className={`h-chip flex-1 justify-center ${lang === l ? 'on' : ''}`} onClick={() => setLang(l)} aria-pressed={lang === l}>
              {l === 'en' ? 'English' : 'हिन्दी'}
            </button>
          ))}
        </div>
      </div>
      <label className="grid gap-1.5">
        <span className="h-label">{hi ? '4 अंकों का PIN (वैकल्पिक)' : '4-digit PIN (optional)'}</span>
        <input className="h-input" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="••••" />
        <span className="h-sub">{hi ? 'लाइब्रेरी के साझा कंप्यूटर पर अपना डेटा अलग रखने के लिए।' : 'Keeps your data separate on a shared library computer.'}</span>
      </label>
      <button className="h-btn mt-1" disabled={!name.trim()}>
        {hi ? 'शुरू करें' : 'Start'}
      </button>
    </form>
  );
}

function Onboarding() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <div className="h-rise text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BRAND.seal} alt={`${BRAND.name} seal`} width={120} height={120} className="mx-auto" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
          L4S <span className="h-acc">Study Hub</span>
        </h1>
        <p className="h-sub mt-1">Formulas · Quizzes · Speed maths · To-do</p>
        <p className="h-sub">सूत्र · क्विज़ · स्पीड मैथ्स · टू-डू</p>
      </div>
      <div className="h-card h-rise">
        <ProfileForm first />
      </div>
    </div>
  );
}

function ProfileGate() {
  const profiles = useHub((s) => s.profiles);
  const activeId = useHub((s) => s.activeId);
  const unlock = useHub((s) => s.unlock);
  const switchProfile = useHub((s) => s.switchProfile);
  const p = profiles[activeId];
  const t = useT();
  const [pin, setPin] = useState('');
  const [bad, setBad] = useState(false);
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6 text-center">
      <div className="mx-auto"><Avatar name={p.name} color={p.color} size={72} /></div>
      <h1 className="text-xl font-extrabold">{p.name}</h1>
      <p className="h-sub flex items-center justify-center gap-1.5"><Lock size={14} /> {t('Enter your PIN', 'अपना PIN डालें')}</p>
      <input
        className={`h-input text-center text-2xl tracking-[0.5em] ${bad ? 'h-shake' : ''}`}
        value={pin}
        inputMode="numeric"
        type="password"
        autoFocus
        aria-label="PIN"
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, '').slice(0, 4);
          setPin(v);
          setBad(false);
          if (v.length === 4) {
            if (v === p.pin) unlock(p.id);
            else {
              setBad(true);
              setPin('');
            }
          }
        }}
      />
      {bad && <p className="text-sm font-semibold text-[var(--bad)]">{t('Wrong PIN. Try again.', 'गलत PIN। फिर कोशिश करें।')}</p>}
      {Object.keys(profiles).length > 1 && (
        <div className="mt-4 grid gap-2">
          <p className="h-label">{t('Other profiles', 'अन्य प्रोफ़ाइल')}</p>
          {Object.values(profiles).filter((o) => o.id !== p.id).map((o) => (
            <button key={o.id} className="h-card-2 flex items-center gap-3 text-left font-semibold" onClick={() => switchProfile(o.id)}>
              <Avatar name={o.name} color={o.color} size={30} /> {o.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfilePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profiles = useHub((s) => s.profiles);
  const activeId = useHub((s) => s.activeId);
  const switchProfile = useHub((s) => s.switchProfile);
  const t = useT();
  const [adding, setAdding] = useState(false);
  return (
    <Modal open={open} onClose={() => { setAdding(false); onClose(); }} title={t('Who is studying?', 'कौन पढ़ रहा है?')}>
      {adding ? (
        <ProfileForm onDone={() => { setAdding(false); onClose(); }} />
      ) : (
        <div className="grid gap-2">
          {Object.values(profiles).map((o) => (
            <button key={o.id} className={`h-card-2 flex min-h-14 items-center gap-3 text-left font-semibold ${o.id === activeId ? 'outline outline-2 outline-[var(--acc)]' : ''}`} onClick={() => { switchProfile(o.id); onClose(); }}>
              <Avatar name={o.name} color={o.color} />
              <span className="flex-1 truncate">{o.name}</span>
              {o.pin && <Lock size={14} className="text-[var(--ht2)]" />}
            </button>
          ))}
          <button className="h-btn ghost mt-1" onClick={() => setAdding(true)}>
            <Plus size={16} /> {t('Add a student', 'नया विद्यार्थी जोड़ें')}
          </button>
          <p className="h-sub mt-1">{t('Each student has separate data, saved only in this browser on this device.', 'हर विद्यार्थी का डेटा अलग रहता है, और केवल इसी डिवाइस के इसी ब्राउज़र में सेव होता है।')}</p>
        </div>
      )}
    </Modal>
  );
}
