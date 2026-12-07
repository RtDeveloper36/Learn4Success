/**
 * Exam patterns. Each exam lists its sections (subject, number of questions), time and marking.
 * Patterns change with every notification: check the latest official notification and edit the numbers here.
 */
import { CHAPTERS, type ChapterId } from '@/content/formulas';
import type { SubjectId } from '@/content/sets';
import type { Question, QuizSession } from './types';
import { buildQuiz } from './questions';
import { buildReasoningQuiz } from './reasoning';
import { buildSetQuiz, subjectSets } from './setq';
import { hashStr } from './rng';
import { buildWordQuiz } from './wordq';
import { weekKey } from './dates';

export interface Section {
  /** label shown to the student */
  en: string;
  hi: string;
  /** subjects that feed this section */
  from: SubjectId[];
  n: number;
}
export interface Exam {
  id: string;
  en: string;
  hi: string;
  sections: Section[];
  minutes: number;
  /** marks for a correct answer */
  marks: number;
  /** marks cut for a wrong answer */
  neg: number;
  /** subjects shown first for this exam */
  subjects: SubjectId[];
}

export const SUBJECTS: { id: SubjectId; en: string; hi: string; emoji: string }[] = [
  { id: 'maths', en: 'Maths', hi: 'गणित', emoji: '📐' },
  { id: 'reason', en: 'Reasoning', hi: 'रीज़निंग', emoji: '🧩' },
  { id: 'gk', en: 'General Knowledge', hi: 'सामान्य ज्ञान', emoji: '🌏' },
  { id: 'science', en: 'General Science', hi: 'सामान्य विज्ञान', emoji: '🔬' },
  { id: 'hindi', en: 'Hindi', hi: 'हिंदी', emoji: 'अ' },
  { id: 'english', en: 'English', hi: 'अंग्रेज़ी', emoji: 'Aa' },
  { id: 'computer', en: 'Computer', hi: 'कंप्यूटर', emoji: '💻' },
  { id: 'cdp', en: 'Child Development & Pedagogy', hi: 'बाल विकास और शिक्षाशास्त्र', emoji: '🧒' },
  { id: 'law', en: 'Law & Constitution', hi: 'कानून और संविधान', emoji: '⚖️' },
  { id: 'physics', en: 'Physics', hi: 'भौतिकी', emoji: '⚛️' },
  { id: 'chemistry', en: 'Chemistry', hi: 'रसायन', emoji: '🧪' },
  { id: 'biology', en: 'Biology', hi: 'जीव विज्ञान', emoji: '🧬' },
];
export const subjectOf = (id: string) => SUBJECTS.find((s) => s.id === id);

const sec = (en: string, hi: string, from: SubjectId[], n: number): Section => ({ en, hi, from, n });
const M = (n: number) => sec('Mathematics', 'गणित', ['maths'], n);
const R = (n: number) => sec('Reasoning', 'रीज़निंग', ['reason'], n);

export const EXAMS: Exam[] = [
  { id: 'rrb-ntpc', en: 'RRB NTPC (CBT 1)', hi: 'RRB NTPC (CBT 1)', sections: [sec('General Awareness', 'सामान्य जागरूकता', ['gk', 'science', 'computer'], 40), M(30), R(30)], minutes: 90, marks: 1, neg: 1 / 3, subjects: ['maths', 'reason', 'gk', 'science', 'computer'] },
  { id: 'rrb-gd', en: 'RRB Group D', hi: 'RRB ग्रुप D', sections: [sec('General Science', 'सामान्य विज्ञान', ['science'], 25), M(25), R(30), sec('General Awareness', 'सामान्य जागरूकता', ['gk'], 20)], minutes: 90, marks: 1, neg: 1 / 3, subjects: ['maths', 'reason', 'science', 'gk'] },
  { id: 'up-constable', en: 'UP Police Constable', hi: 'यूपी पुलिस कांस्टेबल', sections: [sec('General Knowledge', 'सामान्य ज्ञान', ['gk', 'science'], 38), sec('General Hindi', 'सामान्य हिंदी', ['hindi'], 37), sec('Numerical Ability', 'संख्यात्मक योग्यता', ['maths'], 38), sec('Reasoning', 'मानसिक अभिरुचि / तर्कशक्ति', ['reason'], 37)], minutes: 120, marks: 2, neg: 0.5, subjects: ['hindi', 'gk', 'maths', 'reason', 'science'] },
  { id: 'up-si', en: 'UP Police SI', hi: 'यूपी पुलिस SI', sections: [sec('General Hindi', 'सामान्य हिंदी', ['hindi'], 40), sec('Law, Constitution and GK', 'कानून, संविधान और सामान्य ज्ञान', ['law', 'gk'], 40), sec('Numerical Ability', 'संख्यात्मक योग्यता', ['maths'], 40), sec('Reasoning', 'मानसिक अभिरुचि / तर्कशक्ति', ['reason'], 40)], minutes: 120, marks: 2.5, neg: 0, subjects: ['hindi', 'law', 'gk', 'maths', 'reason'] },
  { id: 'ssc', en: 'SSC CGL / CHSL (Tier 1)', hi: 'SSC CGL / CHSL (टियर 1)', sections: [R(25), sec('General Awareness', 'सामान्य जागरूकता', ['gk', 'science', 'computer'], 25), M(25), sec('English', 'अंग्रेज़ी', ['english'], 25)], minutes: 60, marks: 2, neg: 0.5, subjects: ['maths', 'reason', 'gk', 'english', 'science', 'computer'] },
  { id: 'tet', en: 'CTET / UPTET (Paper 1)', hi: 'CTET / UPTET (पेपर 1)', sections: [sec('Child Development & Pedagogy', 'बाल विकास और शिक्षाशास्त्र', ['cdp'], 30), sec('Language I (Hindi)', 'भाषा I (हिंदी)', ['hindi'], 30), sec('Language II (English)', 'भाषा II (अंग्रेज़ी)', ['english'], 30), M(30), sec('Environmental Studies', 'पर्यावरण अध्ययन', ['science', 'gk'], 30)], minutes: 150, marks: 1, neg: 0, subjects: ['cdp', 'hindi', 'english', 'maths', 'science', 'gk'] },
  { id: 'neet', en: 'NEET UG', hi: 'NEET UG', sections: [sec('Physics', 'भौतिकी', ['physics'], 45), sec('Chemistry', 'रसायन', ['chemistry'], 45), sec('Biology', 'जीव विज्ञान', ['biology'], 90)], minutes: 180, marks: 4, neg: 1, subjects: ['physics', 'chemistry', 'biology'] },
  { id: 'other', en: 'Other exam / all subjects', hi: 'अन्य परीक्षा / सभी विषय', sections: [M(15), R(15), sec('General Knowledge and Science', 'सामान्य ज्ञान और विज्ञान', ['gk', 'science'], 20)], minutes: 45, marks: 1, neg: 0, subjects: ['maths', 'reason', 'gk', 'science', 'hindi', 'english', 'computer'] },
];
export const EXAM_BY_ID: Record<string, Exam> = Object.fromEntries(EXAMS.map((e) => [e.id, e]));
export const examOf = (id: string): Exam => EXAM_BY_ID[id] ?? EXAM_BY_ID.ssc;

const MATHS_CHAPTERS = CHAPTERS.map((c) => c.id).filter((c) => c !== 'phy') as ChapterId[];

/** Questions for one section. Sections that have a small bank return fewer questions than asked. */
function sectionQuestions(s: Section, n: number, seed: number): Question[] {
  const out: Question[] = [];
  const per = Math.ceil(n / s.from.length);
  s.from.forEach((subj, i) => {
    const want = Math.min(per, n - out.length);
    if (want <= 0) return;
    const sd = seed + i * 7919;
    if (subj === 'maths') {
      // half word problems (arithmetic), half formula-based questions
      const words = Math.floor(want / 2);
      out.push(...buildWordQuiz(words, sd + 3), ...buildQuiz({ chapters: MATHS_CHAPTERS, kinds: ['numeric', 'numeric', 'missing', 'name', 'trig', 'fact'], n: want - words, seed: sd }));
    }
    else if (subj === 'reason') out.push(...buildReasoningQuiz(want, sd));
    else {
      const sets = subjectSets([subj]);
      const bank = sets.reduce((a, x) => a + x.items.length, 0);
      const fromSets = buildSetQuiz(sets, Math.min(want, bank), sd);
      out.push(...fromSets);
      if (subj === 'physics') out.push(...buildQuiz({ chapters: ['phy'], kinds: ['numeric', 'missing', 'name', 'rightwrong'], n: Math.max(0, want - fromSets.length), seed: sd + 1 }));
    }
  });
  return out.slice(0, n);
}

/** A mock test in the exam's own pattern. scale 1 = full length, 0.25 = quick quarter-length test. */
export function buildExamMock(exam: Exam, scale: number, seed: number): QuizSession | null {
  const qs: Question[] = [];
  const secs: { en: string; hi: string; n: number }[] = [];
  exam.sections.forEach((s, i) => {
    const n = Math.max(3, Math.round(s.n * scale));
    const got = sectionQuestions(s, n, seed + hashStr(exam.id) + i * 104729);
    for (const q of got) qs.push({ ...q, id: `q${qs.length}` });
    if (got.length) secs.push({ en: s.en, hi: s.hi, n: got.length });
  });
  if (!qs.length) return null;
  const full = exam.sections.reduce((a, s) => a + s.n, 0);
  return {
    mode: 'exam',
    title: [`${exam.en} mock`, `${exam.hi} मॉक`],
    qs,
    i: 0,
    picks: qs.map(() => null),
    review: qs.map(() => false),
    elapsed: 0,
    limit: Math.round((exam.minutes * 60 * qs.length) / full),
    neg: exam.neg,
    marks: exam.marks,
    instant: false,
    done: false,
    qms: qs.map(() => 0),
    secs,
  };
}

/** Share of the paper each subject carries in this exam, largest first (from the section sizes). */
export function subjectShare(exam: Exam): { id: SubjectId; pct: number }[] {
  const total = exam.sections.reduce((a, s) => a + s.n, 0);
  const m = new Map<SubjectId, number>();
  for (const s of exam.sections) for (const f of s.from) m.set(f, (m.get(f) ?? 0) + s.n / s.from.length);
  return [...m.entries()].map(([id, n]) => ({ id, pct: Math.round((n / total) * 100) })).sort((a, b) => b.pct - a.pct);
}

/**
 * The weekly L4S test: a quarter-length mock in the exam's pattern.
 * The questions depend only on the week and the exam, so every student gets the same paper.
 */
export function buildWeeklyTest(exam: Exam, week: string = weekKey()): QuizSession | null {
  const s = buildExamMock(exam, 0.25, hashStr(`l4s-weekly-${week}`));
  if (!s) return null;
  return { ...s, mode: 'weekly', title: [`L4S weekly test · ${exam.en}`, `L4S साप्ताहिक टेस्ट · ${exam.hi}`] };
}
