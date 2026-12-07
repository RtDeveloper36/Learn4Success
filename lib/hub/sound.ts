/** Tiny feedback sounds and vibration. Off by default (the library is a silent zone). */
let ctx: AudioContext | null = null;

export function feedback(ok: boolean, enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    navigator.vibrate?.(ok ? 20 : [30, 40, 30]);
    ctx ??= new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = ok ? 880 : 220;
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.18);
  } catch {
    /* sound is optional */
  }
}

/** One soft chime when a focus round ends, so the student does not need to watch the screen. */
export function chime(enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    navigator.vibrate?.([120, 80, 120]);
    ctx ??= new AudioContext();
    [660, 880].forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.frequency.value = f;
      const at = ctx!.currentTime + i * 0.35;
      g.gain.setValueAtTime(0.08, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
      o.connect(g).connect(ctx!.destination);
      o.start(at);
      o.stop(at + 0.6);
    });
  } catch {
    /* sound is optional */
  }
}
