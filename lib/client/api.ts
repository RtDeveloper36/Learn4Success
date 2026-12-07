'use client';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public data: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

/** When a session has expired or was ended elsewhere: clear the cookie, then go to the login page. */
async function toLogin() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } finally {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after a session change clears cached private data
    location.href = `/login?next=${encodeURIComponent(location.pathname)}`;
  }
}

export async function api<T = unknown>(url: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: opts.method ?? (opts.body === undefined ? 'GET' : 'POST'),
      headers: opts.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError(0, 'offline');
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const code = typeof data.error === 'string' ? data.error : 'server_error';
    if (res.status === 401 && !url.startsWith('/api/auth/login') && !url.startsWith('/api/auth/password')) void toLogin();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after a session change clears cached private data
    if (code === 'password_change_required') location.href = '/change-password';
    throw new ApiError(res.status, code, data);
  }
  return data as T;
}

/* ───── tiny SWR-style cache: show the last data at once, refresh in the background ───── */
interface Entry {
  data?: unknown;
  error?: ApiError;
  at: number;
  loading?: Promise<void>;
}
const cache = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();
const emit = (key: string) => listeners.get(key)?.forEach((l) => l());

async function load(key: string) {
  const e = cache.get(key) ?? { at: 0 };
  if (e.loading) return e.loading;
  e.loading = api(key)
    .then((data) => {
      cache.set(key, { data, at: Date.now() });
    })
    .catch((error: ApiError) => {
      cache.set(key, { ...e, error, at: Date.now(), loading: undefined });
    })
    .finally(() => emit(key));
  cache.set(key, e);
  return e.loading;
}

/** Drop cached data for these URLs (or URL prefixes) and reload anything on screen that uses them. */
export function invalidate(...prefixes: string[]) {
  for (const key of [...cache.keys()]) {
    if (prefixes.some((p) => key.startsWith(p))) {
      cache.delete(key);
      if (listeners.get(key)?.size) void load(key);
    }
  }
}

export function useApi<T>(url: string | null, maxAgeMs = 30_000) {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (!url) return () => {};
      const set = listeners.get(url) ?? new Set();
      set.add(cb);
      listeners.set(url, set);
      return () => set.delete(cb);
    },
    [url],
  );
  const entry = useSyncExternalStore(
    subscribe,
    () => (url ? cache.get(url) : undefined),
    () => undefined,
  );
  useEffect(() => {
    if (!url) return;
    const e = cache.get(url);
    if (!e || Date.now() - e.at > maxAgeMs) void load(url);
    const onFocus = () => {
      const cur = cache.get(url);
      if (!cur || Date.now() - cur.at > maxAgeMs) void load(url);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [url, maxAgeMs]);

  return {
    data: entry?.data as T | undefined,
    error: entry?.error,
    loading: !entry?.data && !entry?.error,
    reload: () => (url ? load(url) : Promise.resolve()),
  };
}
