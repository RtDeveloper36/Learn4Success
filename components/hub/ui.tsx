'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { X } from 'lucide-react';

/** Circular progress ring. value is 0..1 */
export function Ring({ value, size = 72, stroke = 8, children, color = 'var(--acc)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--hs2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.2,0.8,0.2,1)' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center text-sm font-extrabold">{children}</div>
    </div>
  );
}

/** Number that counts up when it changes. */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf = 0;
    const from = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 500);
      setShown(Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown}</>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="h-rise max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--hl)] bg-[var(--hs)] p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button className="grid h-11 w-11 place-items-center rounded-full bg-[var(--hs2)]" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon, title, sub, action }: { icon: ReactNode; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="h-card flex flex-col items-center gap-2 py-10 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--acc-soft)] text-[var(--acc)]">{icon}</div>
      <p className="font-bold">{title}</p>
      {sub && <p className="h-sub max-w-xs">{sub}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="h-sub mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/* ───────── toasts with optional undo ───────── */
interface ToastItem {
  id: number;
  msg: string;
  undo?: () => void;
}
const useToasts = create<{ items: ToastItem[] }>(() => ({ items: [] }));
let toastId = 0;
export function toast(msg: string, undo?: () => void) {
  const id = ++toastId;
  useToasts.setState((s) => ({ items: [...s.items.slice(-2), { id, msg, undo }] }));
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) })), undo ? 5000 : 2600);
}
export function ToastHost({ undoLabel }: { undoLabel: string }) {
  const items = useToasts((s) => s.items);
  return (
    <div className="h-no-print pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className="h-rise pointer-events-auto flex items-center gap-3 rounded-2xl border border-[var(--hl)] bg-[var(--hs2)] px-4 py-2.5 text-sm font-semibold shadow-lg">
          {t.msg}
          {t.undo && (
            <button
              className="h-acc font-extrabold"
              onClick={() => {
                t.undo!();
                useToasts.setState((s) => ({ items: s.items.filter((x) => x.id !== t.id) }));
              }}
            >
              {undoLabel}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** Small confetti burst, used only on milestones. */
export function Confetti() {
  const colors = ['#9AFF01', '#38bdf8', '#f472b6', '#fbbf24', '#ffffff'];
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      {Array.from({ length: 36 }, (_, i) => {
        const ang = (i / 36) * Math.PI * 2;
        const dist = 120 + ((i * 53) % 160);
        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/3 h-2.5 w-1.5 rounded-sm"
            style={
              {
                background: colors[i % colors.length],
                '--cx': `${Math.cos(ang) * dist}px`,
                '--cy': `${Math.sin(ang) * dist + 140}px`,
                animation: `h-confetti ${0.9 + (i % 5) * 0.12}s cubic-bezier(0.2,0.8,0.2,1) forwards`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
