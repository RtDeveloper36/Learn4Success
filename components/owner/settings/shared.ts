'use client';
import { useCallback, useState } from 'react';
import { api, ApiError, invalidate } from '@/lib/client/api';
import { errorText } from '@/lib/client/errors';
import { useAppLang } from '@/components/LangDom';
import { toast } from '@/components/app/ui';

/** Runs a change against the API: shows a toast, refreshes affected data, returns field errors for forms. */
export function useMutation() {
  const lang = useAppLang();
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const run = useCallback(
    async <T,>(url: string, opts: { method: string; body?: unknown; done: string; refresh: string[] }): Promise<T | null> => {
      setBusy(true);
      setFieldErrors({});
      try {
        const r = await api<T>(url, { method: opts.method, body: opts.body });
        invalidate(...opts.refresh);
        toast(opts.done);
        return r;
      } catch (e) {
        const err = e instanceof ApiError ? e : new ApiError(0, 'server_error');
        if (err.code === 'invalid' && Array.isArray(err.data.issues)) {
          const fe: Record<string, string> = {};
          for (const i of err.data.issues as { path: string; message: string }[]) fe[i.path] = i.message;
          setFieldErrors(fe);
        }
        toast(errorText(err.code, lang));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [lang],
  );
  return { run, busy, fieldErrors };
}

export const SHIFT_COLORS = ['#9AFF01', '#38BDF8', '#F472B6', '#FBBF24', '#A78BFA', '#34D399', '#FB923C', '#F87171'];
