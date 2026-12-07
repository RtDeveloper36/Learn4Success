import type { Profile, Task } from './types';
import { addDays, dayKey, daysBetween } from './dates';

export const TAGS: { id: string; en: string; hi: string; color: string }[] = [
  { id: 'maths', en: 'Maths', hi: 'गणित', color: '#9AFF01' },
  { id: 'reasoning', en: 'Reasoning', hi: 'रीज़निंग', color: '#38bdf8' },
  { id: 'english', en: 'English', hi: 'अंग्रेज़ी', color: '#f472b6' },
  { id: 'gk', en: 'GK / GS', hi: 'सामान्य ज्ञान', color: '#fbbf24' },
  { id: 'revision', en: 'Revision', hi: 'रिवीज़न', color: '#a78bfa' },
  { id: 'other', en: 'Other', hi: 'अन्य', color: '#a1a1aa' },
];

export const newTask = (title: string, patch: Partial<Task> = {}): Task => ({
  id: `t_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  title: title.trim(),
  tag: 'maths',
  pri: 1,
  due: dayKey(),
  repeat: '',
  done: false,
  min: 0,
  ...patch,
});

/** Once a day: unfinished tasks move to today, and repeating tasks come back. */
export function rollTasks(p: Profile, today = dayKey()) {
  if (p.lastCarry === today) return;
  for (const t of p.tasks) {
    if (!t.done && t.due < today) {
      t.due = today;
      t.carried = true;
    } else if (t.done && t.repeat && t.doneAt && t.doneAt < today) {
      const gap = daysBetween(t.doneAt, today);
      if (t.repeat === 'daily' || gap >= 7) {
        t.done = false;
        t.doneAt = undefined;
        t.due = today;
        t.carried = false;
      }
    }
  }
  // keep the done list short
  const cutoff = addDays(today, -30);
  p.tasks = p.tasks.filter((t) => !(t.done && !t.repeat && (t.doneAt ?? today) < cutoff));
  p.lastCarry = today;
}

/** Study blocks of the active timetable from Timetable Studio (saved in this browser). */
export function readTimetableBlocks(): { title: string; time: string }[] {
  try {
    const raw = JSON.parse(localStorage.getItem('timetable-studio:v1') ?? 'null');
    const st = raw?.state;
    const project = st?.projects?.find((x: { id: string }) => x.id === st.activeId) ?? st?.projects?.[0];
    return (project?.slots ?? [])
      .filter((s: { kind: string; hidden?: boolean }) => s.kind === 'study' && !s.hidden)
      .map((s: { title: string; start: string; end: string }) => ({ title: s.title, time: `${s.start}–${s.end}` }));
  } catch {
    return [];
  }
}

export const SYLLABUS: { id: string; en: string; hi: string }[] = [
  { id: 'number', en: 'Number system, LCM & HCF', hi: 'संख्या पद्धति, LCM और HCF' },
  { id: 'simpl', en: 'Simplification, surds & indices', hi: 'सरलीकरण, करणी और घातांक' },
  { id: 'percent', en: 'Percentage', hi: 'प्रतिशत' },
  { id: 'ratio', en: 'Ratio, proportion & partnership', hi: 'अनुपात, समानुपात और साझेदारी' },
  { id: 'average', en: 'Average & ages', hi: 'औसत और आयु' },
  { id: 'profit', en: 'Profit, loss & discount', hi: 'लाभ, हानि और छूट' },
  { id: 'interest', en: 'Simple & compound interest', hi: 'साधारण और चक्रवृद्धि ब्याज' },
  { id: 'mixture', en: 'Mixture & alligation', hi: 'मिश्रण और एलिगेशन' },
  { id: 'work', en: 'Time & work, pipes & cisterns', hi: 'समय और कार्य, नल और टंकी' },
  { id: 'speed', en: 'Time, speed & distance, trains, boats', hi: 'समय, चाल और दूरी, रेलगाड़ी, नाव' },
  { id: 'algebra', en: 'Algebra', hi: 'बीजगणित' },
  { id: 'geometry', en: 'Geometry: lines, triangles, circles', hi: 'ज्यामिति: रेखाएँ, त्रिभुज, वृत्त' },
  { id: 'coord', en: 'Coordinate geometry', hi: 'निर्देशांक ज्यामिति' },
  { id: 'm2d', en: 'Mensuration 2D', hi: 'क्षेत्रमिति 2D' },
  { id: 'm3d', en: 'Mensuration 3D', hi: 'क्षेत्रमिति 3D' },
  { id: 'trig', en: 'Trigonometry, heights & distances', hi: 'त्रिकोणमिति, ऊँचाई और दूरी' },
  { id: 'stat', en: 'Statistics', hi: 'सांख्यिकी' },
  { id: 'di', en: 'Data interpretation', hi: 'आँकड़ों का निर्वचन (DI)' },
];
