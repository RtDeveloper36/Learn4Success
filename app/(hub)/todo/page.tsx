'use client';

import { useState } from 'react';
import { CalendarClock, Check, ListTodo, Plus, Repeat, Timer, Trash2 } from 'lucide-react';
import { EXAMS, examOf } from '@/lib/hub/exams';
import { addDays, dayKey, daysBetween } from '@/lib/hub/dates';
import { SYLLABUS, TAGS, newTask, readTimetableBlocks } from '@/lib/hub/tasks';
import { startTimer } from '@/lib/hub/timer';
import { useP, useT, useUp } from '@/lib/hub/store';
import type { Task } from '@/lib/hub/types';
import { FocusTimer } from '@/components/hub/FocusTimer';
import { Empty, PageTitle, Ring, toast } from '@/components/hub/ui';

type Tab = 'today' | 'upcoming' | 'done' | 'syllabus' | 'notes';

export default function TodoPage() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const today = dayKey();
  const [tab, setTab] = useState<Tab>('today');
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('maths');
  const [pri, setPri] = useState<0 | 1 | 2>(1);
  const [due, setDue] = useState(today);
  const [repeat, setRepeat] = useState<Task['repeat']>('');
  const [more, setMore] = useState(false);

  const todays = p.tasks.filter((x) => x.due <= today && (!x.done || x.doneAt === today));
  const doneToday = todays.filter((x) => x.done).length;
  const lists: Record<'today' | 'upcoming' | 'done', Task[]> = {
    today: p.tasks.filter((x) => !x.done && x.due <= today).sort((a, b) => b.pri - a.pri),
    upcoming: p.tasks.filter((x) => !x.done && x.due > today).sort((a, b) => a.due.localeCompare(b.due)),
    done: p.tasks.filter((x) => x.done).sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? '')),
  };

  const add = () => {
    if (!title.trim()) return;
    up((d) => { d.tasks.unshift(newTask(title, { tag, pri, due, repeat })); });
    setTitle('');
  };
  const importBlocks = () => {
    const blocks = readTimetableBlocks();
    if (!blocks.length) {
      toast(t('No timetable found in this browser. Make one in Timetable Studio first.', 'इस ब्राउज़र में कोई टाइमटेबल नहीं मिला। पहले टाइमटेबल स्टूडियो में बनाएँ।'));
      return;
    }
    let added = 0;
    up((d) => {
      for (const b of blocks) {
        const name = `${b.title} (${b.time})`;
        if (d.tasks.some((x) => x.title === name && x.due === today)) continue;
        d.tasks.push(newTask(name, { tag: 'other', due: today }));
        added++;
      }
    });
    toast(t(`${added} timetable blocks added to today`, `${added} टाइमटेबल ब्लॉक आज में जोड़े गए`));
  };
  const toggle = (id: string) =>
    up((d) => {
      const x = d.tasks.find((k) => k.id === id);
      if (!x) return;
      x.done = !x.done;
      x.doneAt = x.done ? today : undefined;
    });
  const remove = (task: Task) => {
    up((d) => { d.tasks = d.tasks.filter((k) => k.id !== task.id); });
    toast(t('Task deleted', 'कार्य हटाया गया'), () => up((d) => { d.tasks.unshift(task); }));
  };

  const daysLeft = p.settings.examDate ? daysBetween(today, p.settings.examDate) : null;
  const sylDone = SYLLABUS.filter((s) => p.syllabus[s.id]).length;
  const tabs: [Tab, string, string][] = [['today', 'Today', 'आज'], ['upcoming', 'Upcoming', 'आगे'], ['done', 'Done', 'पूरे'], ['syllabus', 'Syllabus', 'सिलेबस'], ['notes', 'Notes', 'नोट्स']];

  return (
    <div>
      <PageTitle title={t('To-do and focus', 'टू-डू और फ़ोकस')} sub={t('Plan the day, then study one task at a time.', 'दिन की योजना बनाएँ, फिर एक समय में एक कार्य पढ़ें।')} right={<Ring value={todays.length ? doneToday / todays.length : 0} size={56} stroke={6}><span className="text-xs">{doneToday}/{todays.length}</span></Ring>} />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <form className="h-card mb-3" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <div className="flex gap-2">
              <input className="h-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={t('Add a task, e.g. 30 mensuration questions', 'कार्य जोड़ें, जैसे क्षेत्रमिति के 30 प्रश्न')} aria-label={t('New task', 'नया कार्य')} />
              <button className="h-btn shrink-0" disabled={!title.trim()} aria-label={t('Add task', 'कार्य जोड़ें')}><Plus size={20} /></button>
            </div>
            <div className="h-scroll mt-2 flex gap-1.5">
              {TAGS.map((g) => (
                <button type="button" key={g.id} className={`h-chip ${tag === g.id ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setTag(g.id)} aria-pressed={tag === g.id}>
                  <span className="h-2 w-2 rounded-full" style={{ background: g.color }} /> {hi ? g.hi : g.en}
                </button>
              ))}
              <button type="button" className="h-chip" style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setMore((v) => !v)} aria-expanded={more}>{t('Options', 'विकल्प')}</button>
            </div>
            {more && (
              <div className="h-rise mt-2 flex flex-wrap items-center gap-1.5">
                {[t('Low', 'कम'), t('Normal', 'सामान्य'), t('High', 'ज़रूरी')].map((l, i) => <button type="button" key={i} className={`h-chip ${pri === i ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setPri(i as 0 | 1 | 2)} aria-pressed={pri === i}>{l}</button>)}
                <button type="button" className={`h-chip ${due === today ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setDue(today)}>{t('Today', 'आज')}</button>
                <button type="button" className={`h-chip ${due === addDays(today, 1) ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setDue(addDays(today, 1))}>{t('Tomorrow', 'कल')}</button>
                <input type="date" className="h-input" style={{ width: 'auto', minHeight: 32 }} value={due} min={today} onChange={(e) => setDue(e.target.value || today)} aria-label={t('Due date', 'नियत तिथि')} />
                <button type="button" className={`h-chip ${repeat === 'daily' ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setRepeat(repeat === 'daily' ? '' : 'daily')} aria-pressed={repeat === 'daily'}><Repeat size={13} /> {t('Daily', 'रोज़')}</button>
                <button type="button" className={`h-chip ${repeat === 'weekly' ? 'on' : ''}`} style={{ minHeight: 32, padding: '0 10px' }} onClick={() => setRepeat(repeat === 'weekly' ? '' : 'weekly')} aria-pressed={repeat === 'weekly'}><Repeat size={13} /> {t('Weekly', 'साप्ताहिक')}</button>
              </div>
            )}
          </form>

          <div className="h-scroll mb-3 flex gap-2" role="tablist">
            {tabs.map(([id, en, h]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={`h-chip ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>
                {t(en, h)}{id in lists ? ` · ${lists[id as 'today'].length}` : id === 'syllabus' ? ` · ${Math.round((sylDone / SYLLABUS.length) * 100)}%` : ''}
              </button>
            ))}
          </div>

          {tab === 'today' && (
            <button className="h-btn ghost sm mb-3" onClick={importBlocks}><CalendarClock size={15} /> {t("Import today's timetable", 'आज का टाइमटेबल लाएँ')}</button>
          )}

          {(tab === 'today' || tab === 'upcoming' || tab === 'done') &&
            (lists[tab].length === 0 ? (
              <Empty icon={<ListTodo size={24} />} title={tab === 'done' ? t('Nothing finished yet', 'अभी कुछ पूरा नहीं हुआ') : t('No tasks here', 'यहाँ कोई कार्य नहीं')} sub={tab === 'today' ? t('Add your first task above, or import your timetable.', 'ऊपर अपना पहला कार्य जोड़ें, या टाइमटेबल लाएँ।') : undefined} />
            ) : (
              <ul className="grid gap-2">
                {lists[tab].map((x) => {
                  const g = TAGS.find((k) => k.id === x.tag) ?? TAGS[5];
                  return (
                    <li key={x.id} className="h-card h-rise flex items-center gap-3 py-3">
                      <button onClick={() => toggle(x.id)} role="checkbox" aria-checked={x.done} aria-label={x.title} className="grid h-11 w-11 shrink-0 place-items-center">
                        <span className="grid h-7 w-7 place-items-center rounded-full border-2" style={x.done ? { background: 'var(--acc)', borderColor: 'var(--acc)', color: 'var(--acc-ink)' } : { borderColor: g.color }}>{x.done && <Check size={16} className="h-pop" />}</span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`font-semibold leading-snug ${x.done ? 'text-[var(--ht2)] line-through' : ''}`}>{x.title}</p>
                        <p className="h-sub mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
                          <span style={{ color: g.color }}>● {hi ? g.hi : g.en}</span>
                          {x.pri === 2 && <span style={{ color: 'var(--bad)' }}>{t('High', 'ज़रूरी')}</span>}
                          {x.carried && !x.done && <span style={{ color: 'var(--warn)' }}>{t('carried over', 'कल से बचा')}</span>}
                          {x.repeat && <span><Repeat size={11} className="inline" /> {x.repeat === 'daily' ? t('daily', 'रोज़') : t('weekly', 'साप्ताहिक')}</span>}
                          {x.due > today && <span>{x.due}</span>}
                          {x.min > 0 && <span>{x.min} {t('min focused', 'मिनट फ़ोकस')}</span>}
                        </p>
                      </div>
                      {!x.done && (
                        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--acc-soft)] text-[var(--acc)]" onClick={() => { up((d) => { d.timer.running = false; d.timer.phase = 'focus'; d.timer.left = d.timer.focusMin * 60000; startTimer(d, x.id); }); toast(t('Focus started', 'फ़ोकस शुरू')); }} aria-label={t('Start focus on this task', 'इस कार्य पर फ़ोकस शुरू करें')}>
                          <Timer size={18} />
                        </button>
                      )}
                      <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--ht2)]" onClick={() => remove(x)} aria-label={t('Delete task', 'कार्य हटाएँ')}><Trash2 size={17} /></button>
                    </li>
                  );
                })}
              </ul>
            ))}

          {tab === 'syllabus' && (
            <div className="h-card">
              <div className="mb-3 flex items-center gap-3">
                <Ring value={sylDone / SYLLABUS.length} size={56} stroke={6}><span className="text-xs">{Math.round((sylDone / SYLLABUS.length) * 100)}%</span></Ring>
                <div><p className="font-extrabold">{t('Maths syllabus tracker', 'गणित सिलेबस ट्रैकर')}</p><p className="h-sub text-xs">{t('Tick a topic when you have finished it once.', 'किसी विषय को एक बार पूरा करने पर टिक करें।')}</p></div>
              </div>
              <ul className="grid gap-1 sm:grid-cols-2">
                {SYLLABUS.map((s) => (
                  <li key={s.id}>
                    <button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left text-sm font-semibold hover:bg-[var(--hs2)]" role="checkbox" aria-checked={!!p.syllabus[s.id]} onClick={() => up((d) => { d.syllabus[s.id] = !d.syllabus[s.id]; })}>
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2" style={p.syllabus[s.id] ? { background: 'var(--acc)', borderColor: 'var(--acc)', color: 'var(--acc-ink)' } : { borderColor: 'var(--hl)' }}>{p.syllabus[s.id] && <Check size={14} />}</span>
                      <span className={p.syllabus[s.id] ? 'text-[var(--ht2)]' : ''}>{hi ? s.hi : s.en}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'notes' && (
            <div className="h-card">
              <p className="mb-2 font-extrabold">{t('Quick notes', 'झटपट नोट्स')}</p>
              <textarea className="h-input min-h-64 py-3 leading-relaxed" value={p.notes} onChange={(e) => up((d) => { d.notes = e.target.value; })} placeholder={t('Write your own tricks, doubts and formulas to remember…', 'अपनी ट्रिक, शंकाएँ और याद रखने वाले सूत्र लिखें…')} aria-label={t('Quick notes', 'झटपट नोट्स')} />
              <p className="h-sub mt-1 text-xs">{t('Saved automatically.', 'अपने आप सेव होता है।')}</p>
            </div>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 content-start gap-3">
          <FocusTimer />
          <div className="h-card">
            <p className="h-label mb-2">{t('Exam countdown', 'परीक्षा काउंटडाउन')}</p>
            {daysLeft !== null && daysLeft >= 0 && (
              <p className="mb-2"><span className="h-math text-4xl font-bold text-[var(--acc)]">{daysLeft}</span> <span className="font-semibold">{t('days to', 'दिन बाकी:')} {hi ? examOf(p.settings.exam).hi : examOf(p.settings.exam).en}</span></p>
            )}
            <div className="grid gap-2">
              <select className="h-input" value={examOf(p.settings.exam).id} onChange={(e) => up((d) => { d.settings.exam = e.target.value; })} aria-label={t('Exam', 'परीक्षा')}>
                {EXAMS.map((e) => <option key={e.id} value={e.id}>{hi ? e.hi : e.en}</option>)}
              </select>
              <input type="date" className="h-input" value={p.settings.examDate} onChange={(e) => up((d) => { d.settings.examDate = e.target.value; })} aria-label={t('Exam date', 'परीक्षा की तिथि')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
