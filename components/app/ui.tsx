'use client';
import { useEffect, useId, useState, useSyncExternalStore, type InputHTMLAttributes, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Modal } from '@/components/hub/ui';
import { useAppLang } from '@/components/LangDom';
import { setLang, type AppLang } from '@/lib/lang';
import { APP_THEME_KEY, type AppTheme } from '@/lib/client/theme';
import { useL } from '@/lib/client/i18n';

export { Modal, toast, ToastHost, Empty, PageTitle } from '@/components/hub/ui';

/** Label + control + hint/error, with the label tied to the input for screen readers. */
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | null; children: (id: string, describedBy?: string) => ReactNode }) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      {children(id, hint || error ? noteId : undefined)}
      {error ? (
        <p id={noteId} className="text-xs font-semibold text-[var(--bad)]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="h-sub text-xs">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({ label, hint, error, ...rest }: { label: string; hint?: string; error?: string | null } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id, describedBy) => <input id={id} aria-describedby={describedBy} aria-invalid={error ? true : undefined} className="h-input" {...rest} />}
    </Field>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`h-skel ${className}`} aria-hidden />;
}

export function Section({ title, sub, right, children }: { title: string; sub?: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="h-card h-rise">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
          {sub ? <p className="h-sub mt-0.5">{sub}</p> : null}
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** Asks before anything is deleted. */
export function Confirm({ open, title, text, confirmLabel, danger = true, busy, onConfirm, onClose }: { open: boolean; title: string; text: string; confirmLabel: string; danger?: boolean; busy?: boolean; onConfirm: () => void; onClose: () => void }) {
  const t = useL();
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="h-sub mb-5 text-[0.95rem]">{text}</p>
      <div className="flex justify-end gap-2">
        <button type="button" className="h-btn ghost" onClick={onClose}>
          {t('Cancel', 'रद्द करें')}
        </button>
        <button type="button" className={`h-btn ${danger ? 'danger' : ''}`} onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function LangSwitch() {
  const lang = useAppLang();
  return (
    <div className="flex overflow-hidden rounded-full border border-[var(--hl)] text-xs font-bold" role="group" aria-label="Language / भाषा">
      {(['en', 'hi'] as AppLang[]).map((l) => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className="min-h-9 px-3" style={lang === l ? { background: 'var(--acc)', color: 'var(--acc-ink)' } : undefined}>
          {l === 'en' ? 'EN' : 'हिन्दी'}
        </button>
      ))}
    </div>
  );
}

/* ───── light / dark ───── */
const THEME_EVENT = 'l4s-app-theme';
function readTheme(): AppTheme {
  try {
    const v = localStorage.getItem(APP_THEME_KEY);
    return v === 'light' || v === 'system' ? v : 'dark';
  } catch {
    return 'dark';
  }
}
function applyTheme(t: AppTheme) {
  const light = t === 'light' || (t === 'system' && matchMedia('(prefers-color-scheme: light)').matches);
  if (light) document.documentElement.setAttribute('data-app-theme', 'light');
  else document.documentElement.removeAttribute('data-app-theme');
}
export function useAppTheme(): [AppTheme, (t: AppTheme) => void] {
  const theme = useSyncExternalStore(
    (cb) => {
      window.addEventListener(THEME_EVENT, cb);
      return () => window.removeEventListener(THEME_EVENT, cb);
    },
    readTheme,
    () => 'dark' as AppTheme,
  );
  useEffect(() => applyTheme(theme), [theme]);
  const set = (t: AppTheme) => {
    try {
      localStorage.setItem(APP_THEME_KEY, t);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  return [theme, set];
}

export function ThemeToggle() {
  const t = useL();
  const [theme, setTheme] = useAppTheme();
  const light = theme === 'light';
  return (
    <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-[var(--hl)]" onClick={() => setTheme(light ? 'dark' : 'light')} aria-label={light ? t('Switch to dark mode', 'डार्क मोड चालू करें') : t('Switch to light mode', 'लाइट मोड चालू करें')}>
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

/** Password input with a show/hide toggle. */
export function PasswordField({ label, value, onChange, autoComplete, error, hint }: { label: string; value: string; onChange: (v: string) => void; autoComplete: string; error?: string | null; hint?: string }) {
  const t = useL();
  const [show, setShow] = useState(false);
  return (
    <Field label={label} hint={hint} error={error}>
      {(id, describedBy) => (
        <div className="relative">
          <input id={id} type={show ? 'text' : 'password'} className="h-input pr-20" value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} aria-describedby={describedBy} aria-invalid={error ? true : undefined} required />
          <button type="button" className="absolute top-1/2 right-1.5 min-h-9 -translate-y-1/2 rounded-[10px] px-3 text-xs font-bold text-[var(--ht2)]" onClick={() => setShow((s) => !s)} aria-pressed={show}>
            {show ? t('Hide', 'छिपाएँ') : t('Show', 'दिखाएँ')}
          </button>
        </div>
      )}
    </Field>
  );
}
