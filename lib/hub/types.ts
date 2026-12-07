export type Lang = 'en' | 'hi';

export interface Settings {
  lang: Lang;
  theme: 'dark' | 'light';
  /** 0 small, 1 normal, 2 large */
  text: 0 | 1 | 2;
  sound: boolean;
  /** reduce motion */
  calm: boolean;
  exam: string;
  examDate: string;
  /** daily question target */
  goal: number;
  /** first-time welcome finished */
  setup: boolean;
}

/** per-formula learning state */
export interface FState {
  bm?: boolean;
  st?: 'know' | 'learn';
  /** spaced-revision box 1..5 */
  box?: number;
  /** next revision day (YYYY-MM-DD) */
  due?: string;
}

export interface FactStat {
  c: number;
  w: number;
  /** average answer time of correct answers, ms */
  ms: number;
}

export interface DayStat {
  q: number;
  c: number;
  min: number;
}

/** Small drawings used in reasoning questions. */
export type Vis =
  | { t: 'path'; moves: [string, number][] }
  | { t: 'clock'; h: number; m: number; mirror?: boolean }
  | { t: 'text'; s: string; flip: 'none' | 'x' | 'y'; rev?: boolean }
  | { t: 'venn'; k: 'nested' | 'two-in-one' | 'three-cross' | 'one-in-one-apart' | 'two-cross-apart' | 'apart' }
  | { t: 'tri'; n: number }
  | { t: 'grid'; r: number; c: number };

/** A picture inside a question: path under the site root, width, height. */
export type Pic = [string, number, number];

export interface Question {
  id: string;
  ch: string;
  fid?: string;
  fig?: string;
  en: string;
  hi: string;
  /** optional formula shown under the question */
  expr?: string;
  opts: string[];
  optsHi?: string[];
  ans: number;
  exEn: string;
  exHi: string;
  /** drawing shown with the question */
  vis?: Vis;
  /** drawings used as the options (same order as opts) */
  optVis?: Vis[];
  /** drawing shown with the explanation, after answering */
  exVis?: Vis;
  /** question as a picture (English view), e.g. symbols printed in the exam */
  img?: Pic;
  /** question as a picture (Hindi view) */
  imgHi?: Pic;
  /** options as pictures (same order as opts) */
  optImg?: (Pic | null)[];
  optImgHi?: (Pic | null)[];
  /** dropped in the official key: counts as right for everyone */
  drop?: boolean;
  /** where the question comes from, e.g. exam date and shift */
  src?: string;
}

export interface QuizSession {
  mode: string;
  title: [string, string];
  qs: Question[];
  i: number;
  picks: (number | null)[];
  review: boolean[];
  /** time used so far in ms; the clock only runs while the quiz is open */
  elapsed: number;
  /** time limit in seconds, 0 = none */
  limit: number;
  /** marks cut for a wrong answer (each question carries 2 marks in mock mode) */
  neg: number;
  /** marks for each correct answer (2 when not set) */
  marks?: number;
  /** show the answer after each question (practice) or only at the end (mock) */
  instant: boolean;
  done: boolean;
  /** time spent on each question, ms */
  qms?: number[];
  /** sections in order (exam mocks) */
  secs?: { en: string; hi: string; n: number }[];
  /** the student has gone through the answers of a finished timed test */
  seen?: boolean;
}

export interface BuilderSession {
  level: 0 | 1 | 2;
  ids: string[];
  round: number;
  /** shuffled pieces of the current round (correct pieces + wrong ones) */
  pieces: string[];
  /** indexes into pieces, in the order the student tapped them */
  placed: number[];
  /** null = not checked yet */
  verdict: boolean | null;
  results: boolean[];
  elapsed: number;
}

export interface Task {
  id: string;
  title: string;
  tag: string;
  pri: 0 | 1 | 2;
  due: string;
  repeat: '' | 'daily' | 'weekly';
  done: boolean;
  doneAt?: string;
  /** focus minutes spent */
  min: number;
  carried?: boolean;
}

export interface Timer {
  running: boolean;
  phase: 'focus' | 'break';
  /** timestamp when the current phase ends (while running) */
  endsAt: number;
  /** ms left (while paused) */
  left: number;
  focusMin: number;
  breakMin: number;
  rounds: number;
  taskId: string;
}

export type Why = 'concept' | 'calc' | 'misread' | 'guess' | 'time';

export interface Mistake {
  q: Question;
  streak: number;
  /** why it went wrong, chosen by the student */
  why?: Why;
  /** day it was added */
  d?: string;
  /** last day it was answered correctly in a retry */
  okDay?: string;
}

export interface SecResult {
  en: string;
  hi: string;
  n: number;
  right: number;
  wrong: number;
  skipped: number;
  ms: number;
  marks: number;
  outOf: number;
}

/** One finished timed test, kept for the trend chart. */
export interface MockRec {
  d: string;
  mode: string;
  exam: string;
  title: [string, string];
  marks: number;
  outOf: number;
  right: number;
  wrong: number;
  skipped: number;
  ms: number;
  secs: SecResult[];
}

/** Library membership details typed in by the student (not checked by the library). */
export interface Member {
  id: string;
  seat: string;
  shift: string;
  validTill: string;
  feeDue: string;
}

export interface Profile {
  id: string;
  name: string;
  color: string;
  pin: string;
  createdAt: number;
  settings: Settings;
  f: Record<string, FState>;
  facts: Record<string, FactStat>;
  days: Record<string, DayStat>;
  chap: Record<string, { q: number; c: number }>;
  best: Record<string, number>;
  mistakes: Mistake[];
  quiz: QuizSession | null;
  builder: BuilderSession | null;
  tasks: Task[];
  notes: string;
  syllabus: Record<string, boolean>;
  timer: Timer;
  /** date → score of the daily challenge */
  daily: Record<string, number>;
  lastCarry: string;
  mocks: MockRec[];
  /** target score in percent, per exam id */
  target: Record<string, number>;
  /** focus sessions with the subject studied */
  focus: { d: string; min: number; sub: string }[];
  /** minutes of a finished focus round that still need a subject */
  askFocus: number;
  lastBackup: string;
  /** week (Monday date) → weekly L4S test result */
  weekly: Record<string, { marks: number; outOf: number; right: number; n: number; ms: number; exam: string }>;
  member: Member;
  /** day → check-in time */
  attend: Record<string, string>;
  /** notes reader: last page and pages seen, per note */
  reading: Record<string, { page: number; seen: number[] }>;
  noteView: { zoom: number; mode: 'cols' | 'page'; night: boolean };
}
