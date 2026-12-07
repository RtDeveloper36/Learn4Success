/**
 * Study Hub store. Everything is saved to localStorage after every change (synchronously),
 * so a power cut, refresh or closed tab never loses work. Data is kept per student profile.
 */
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang, Profile, Settings, Timer } from './types';
import { addDays, dayKey, weekKey } from './dates';

export const HUB_KEY = 'l4s-hub:v1';
export const HUB_VERSION = 1;

export const PROFILE_COLORS = ['#9AFF01', '#38bdf8', '#f472b6', '#fbbf24', '#a78bfa', '#fb923c'];

const defaultSettings = (): Settings => ({ lang: 'en', theme: 'dark', text: 1, sound: false, calm: false, exam: 'ssc', examDate: '', goal: 30, setup: false });
const defaultTimer = (): Timer => ({ running: false, phase: 'focus', endsAt: 0, left: 25 * 60000, focusMin: 25, breakMin: 5, rounds: 0, taskId: '' });

export function blankProfile(name: string, lang: Lang = 'en', color = PROFILE_COLORS[0], pin = ''): Profile {
  return {
    id: `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name,
    color,
    pin,
    createdAt: Date.now(),
    settings: { ...defaultSettings(), lang },
    f: {},
    facts: {},
    days: {},
    chap: {},
    best: {},
    mistakes: [],
    quiz: null,
    builder: null,
    tasks: [],
    notes: '',
    syllabus: {},
    timer: defaultTimer(),
    daily: {},
    lastCarry: '',
    mocks: [],
    target: {},
    focus: [],
    askFocus: 0,
    lastBackup: '',
    weekly: {},
    member: { id: '', seat: '', shift: '', validTill: '', feeDue: '' },
    attend: {},
    reading: {},
    noteView: { zoom: 100, mode: 'cols', night: false },
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Repair a loaded profile: keep whatever is valid, fill the rest with defaults. Never throws. */
export function repairProfile(raw: unknown): Profile | null {
  if (!isObj(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  const base = blankProfile(raw.name);
  const obj = <T,>(v: unknown, d: T): T => (isObj(v) ? (v as T) : d);
  const arr = <T,>(v: unknown, d: T[]): T[] => (Array.isArray(v) ? (v as T[]) : d);
  const quiz = isObj(raw.quiz) && Array.isArray(raw.quiz.qs) && Array.isArray(raw.quiz.picks) ? (raw.quiz as unknown as Profile['quiz']) : null;
  const builder = isObj(raw.builder) && Array.isArray(raw.builder.ids) && Array.isArray(raw.builder.pieces) ? (raw.builder as unknown as Profile['builder']) : null;
  return {
    ...base,
    id: raw.id,
    color: typeof raw.color === 'string' ? raw.color : base.color,
    pin: typeof raw.pin === 'string' ? raw.pin : '',
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : base.createdAt,
    // profiles made before the welcome steps existed are treated as already set up
    settings: { ...base.settings, setup: true, ...obj(raw.settings, {}) },
    f: obj(raw.f, {}),
    facts: obj(raw.facts, {}),
    days: obj(raw.days, {}),
    chap: obj(raw.chap, {}),
    best: obj(raw.best, {}),
    mistakes: arr(raw.mistakes, []),
    quiz,
    builder,
    tasks: arr(raw.tasks, []),
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    syllabus: obj(raw.syllabus, {}),
    timer: { ...base.timer, ...obj(raw.timer, {}) },
    daily: obj(raw.daily, {}),
    lastCarry: typeof raw.lastCarry === 'string' ? raw.lastCarry : '',
    mocks: arr(raw.mocks, []),
    target: obj(raw.target, {}),
    focus: arr(raw.focus, []),
    askFocus: typeof raw.askFocus === 'number' ? raw.askFocus : 0,
    lastBackup: typeof raw.lastBackup === 'string' ? raw.lastBackup : '',
    weekly: obj(raw.weekly, {}),
    member: { ...base.member, ...obj(raw.member, {}) },
    attend: obj(raw.attend, {}),
    reading: obj(raw.reading, {}),
    noteView: { ...base.noteView, ...obj(raw.noteView, {}) },
  };
}

interface HubState {
  profiles: Record<string, Profile>;
  activeId: string;
  hydrated: boolean;
  /** profile ids unlocked with their PIN in this tab (not saved) */
  unlocked: Record<string, boolean>;
  addProfile: (name: string, lang: Lang, color?: string, pin?: string) => void;
  switchProfile: (id: string) => void;
  removeProfile: (id: string) => void;
  unlock: (id: string) => void;
  /** change the active profile; the mutator receives a copy it may edit freely */
  up: (fn: (p: Profile) => void) => void;
  importProfile: (raw: unknown) => boolean;
}

export const useHub = create<HubState>()(
  persist(
    (set, get) => ({
      profiles: {},
      activeId: '',
      hydrated: false,
      unlocked: {},
      addProfile: (name, lang, color, pin) => {
        const p = blankProfile(name.trim() || 'Student', lang, color, pin);
        set((s) => ({ profiles: { ...s.profiles, [p.id]: p }, activeId: p.id, unlocked: { ...s.unlocked, [p.id]: true } }));
      },
      switchProfile: (id) => set({ activeId: id }),
      removeProfile: (id) =>
        set((s) => {
          const profiles = { ...s.profiles };
          delete profiles[id];
          return { profiles, activeId: s.activeId === id ? (Object.keys(profiles)[0] ?? '') : s.activeId };
        }),
      unlock: (id) => set((s) => ({ unlocked: { ...s.unlocked, [id]: true } })),
      up: (fn) => {
        const s = get();
        const cur = s.profiles[s.activeId];
        if (!cur) return;
        const next = structuredClone(cur);
        fn(next);
        set({ profiles: { ...s.profiles, [next.id]: next } });
      },
      importProfile: (raw) => {
        const p = repairProfile(raw);
        if (!p) return false;
        set((s) => ({ profiles: { ...s.profiles, [p.id]: p }, activeId: p.id, unlocked: { ...s.unlocked, [p.id]: true } }));
        return true;
      },
    }),
    {
      name: HUB_KEY,
      version: HUB_VERSION,
      skipHydration: true,
      partialize: (s) => ({ profiles: s.profiles, activeId: s.activeId }),
      migrate: (persisted) => persisted,
      merge: (persisted, current) => {
        const out = { ...current, hydrated: true };
        if (!isObj(persisted)) return out;
        const profiles: Record<string, Profile> = {};
        if (isObj(persisted.profiles)) {
          for (const raw of Object.values(persisted.profiles)) {
            const p = repairProfile(raw);
            if (p) profiles[p.id] = p;
          }
        }
        const activeId = typeof persisted.activeId === 'string' && profiles[persisted.activeId] ? persisted.activeId : (Object.keys(profiles)[0] ?? '');
        return { ...out, profiles, activeId };
      },
    },
  ),
);

/** The active profile. Pages are only rendered once a profile exists (see HubShell). */
export function useP(): Profile {
  return useHub((s) => s.profiles[s.activeId]) as Profile;
}
export const useUp = () => useHub((s) => s.up);

export function useT() {
  const lang = useHub((s) => s.profiles[s.activeId]?.settings.lang ?? 'en');
  return (en: string, hi: string) => (lang === 'hi' ? hi : en);
}

/* ───────── progress helpers (call inside up()) ───────── */

export function bumpDay(p: Profile, patch: Partial<{ q: number; c: number; min: number }>) {
  const k = dayKey();
  const d = p.days[k] ?? { q: 0, c: 0, min: 0 };
  p.days[k] = { q: d.q + (patch.q ?? 0), c: d.c + (patch.c ?? 0), min: d.min + (patch.min ?? 0) };
}

export function recordAnswer(p: Profile, ch: string, correct: boolean) {
  bumpDay(p, { q: 1, c: correct ? 1 : 0 });
  const c = p.chap[ch] ?? { q: 0, c: 0 };
  p.chap[ch] = { q: c.q + 1, c: c.c + (correct ? 1 : 0) };
}

/** A day counts for the streak with a small minimum: 10 questions or 15 focus minutes. */
export const STREAK_MIN_Q = 10;
export const STREAK_MIN_MIN = 15;
export const dayCounts = (d?: { q: number; min: number }) => !!d && (d.q >= STREAK_MIN_Q || d.min >= STREAK_MIN_MIN);

/**
 * Days in a row that met the daily minimum, ending today (or yesterday if today is not done yet).
 * One missed day per week (Monday to Sunday) is forgiven as a "freeze", but never two missed days in a row.
 * A frozen day keeps the streak alive without adding to it.
 */
export function streakInfo(p: Profile, today: string = dayKey()): { n: number; frozen: string[] } {
  const ok = (k: string) => dayCounts(p.days[k]);
  let k = ok(today) ? today : addDays(today, -1);
  let n = 0;
  const frozen: string[] = [];
  const usedWeeks = new Set<string>();
  for (let guard = 0; guard < 3650; guard++) {
    if (ok(k)) {
      n++;
      k = addDays(k, -1);
      continue;
    }
    const wk = weekKey(k);
    const before = addDays(k, -1);
    if (n > 0 && !usedWeeks.has(wk) && ok(before)) {
      usedWeeks.add(wk);
      frozen.push(k);
      k = before;
      continue;
    }
    break;
  }
  return { n, frozen };
}
export const streakOf = (p: Profile): number => streakInfo(p).n;
