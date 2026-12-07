/** Focus timer based on timestamps, so it stays correct after a refresh, a locked screen or a closed tab. */
import type { Profile } from './types';
import { bumpDay } from './store';

export function startTimer(p: Profile, taskId?: string) {
  const t = p.timer;
  if (taskId !== undefined) t.taskId = taskId;
  if (t.running) return;
  if (t.left <= 0) t.left = (t.phase === 'focus' ? t.focusMin : t.breakMin) * 60000;
  t.endsAt = Date.now() + t.left;
  t.running = true;
}

export function pauseTimer(p: Profile) {
  const t = p.timer;
  if (!t.running) return;
  t.left = Math.max(0, t.endsAt - Date.now());
  t.running = false;
}

export function resetTimer(p: Profile) {
  const t = p.timer;
  t.running = false;
  t.phase = 'focus';
  t.left = t.focusMin * 60000;
}

export const timeLeft = (p: Profile, now = Date.now()) => (p.timer.running ? Math.max(0, p.timer.endsAt - now) : p.timer.left);

/** Call when the running phase has reached its end. Returns the phase that just finished. */
export function completePhase(p: Profile): 'focus' | 'break' | null {
  const t = p.timer;
  if (!t.running || Date.now() < t.endsAt) return null;
  const finished = t.phase;
  t.running = false;
  if (finished === 'focus') {
    bumpDay(p, { min: t.focusMin });
    p.askFocus = (p.askFocus ?? 0) + t.focusMin;
    const task = p.tasks.find((x) => x.id === t.taskId);
    if (task) task.min += t.focusMin;
    t.rounds += 1;
    t.phase = 'break';
    t.left = (t.rounds % 4 === 0 ? Math.max(15, t.breakMin) : t.breakMin) * 60000;
  } else {
    t.phase = 'focus';
    t.left = t.focusMin * 60000;
  }
  return finished;
}
