'use client';
import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { api, ApiError, useApi } from '@/lib/client/api';
import { errorText } from '@/lib/client/errors';
import { useL } from '@/lib/client/i18n';
import { useAppLang } from '@/components/LangDom';
import { passwordProblem } from '@/lib/auth/password';
import { PasswordField, Skeleton } from '@/components/app/ui';
import { AuthFrame } from './AuthFrame';

interface Me {
  user: { role: 'owner' | 'student'; phone: string; mustChangePassword: boolean };
}

/** First-login (forced) password change; also reachable from settings for a normal change. */
export function ChangePasswordForm() {
  const t = useL();
  const lang = useAppLang();
  const me = useApi<Me>('/api/auth/me', 0);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const forced = me.data?.user.mustChangePassword ?? true;
  const problem = next ? passwordProblem(next, me.data?.user.phone) : null;
  const mismatch = again.length > 0 && again !== next;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (problem) return setError(errorText(`password_${problem}`, lang));
    if (next !== again) return setError(t('The two new passwords do not match.', 'दोनों नए पासवर्ड एक जैसे नहीं हैं।'));
    setBusy(true);
    try {
      const r = await api<{ home: string }>('/api/auth/password', { body: { currentPassword: current, newPassword: next } });
      location.href = r.home;
    } catch (err) {
      setError(errorText(err instanceof ApiError ? err.code : 'server_error', lang));
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      title={forced ? t('Set your own password', 'अपना पासवर्ड बनाइए') : t('Change password', 'पासवर्ड बदलें')}
      sub={forced ? t('You logged in with a temporary password. Choose your own to continue.', 'आपने अस्थायी पासवर्ड से लॉगिन किया है। आगे बढ़ने के लिए अपना पासवर्ड चुनें।') : undefined}
    >
      {me.loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <PasswordField label={forced ? t('Temporary password', 'अस्थायी पासवर्ड') : t('Current password', 'मौजूदा पासवर्ड')} value={current} onChange={setCurrent} autoComplete="current-password" />
          <PasswordField
            label={t('New password', 'नया पासवर्ड')}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            hint={t('At least 6 characters. Not your mobile number, not 123456.', 'कम से कम 6 अक्षर/अंक। मोबाइल नंबर या 123456 नहीं।')}
            error={problem ? errorText(`password_${problem}`, lang) : null}
          />
          <PasswordField label={t('New password again', 'नया पासवर्ड दोबारा')} value={again} onChange={setAgain} autoComplete="new-password" error={mismatch ? t('Does not match.', 'मेल नहीं खाता।') : null} />
          {error ? (
            <p className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="h-btn" disabled={busy || !current || !next || !again}>
            <KeyRound size={18} /> {busy ? t('Saving…', 'सेव हो रहा है…') : t('Save password', 'पासवर्ड सेव करें')}
          </button>
          <p className="h-sub text-xs">{t('This logs you out on every other phone or computer.', 'इससे बाकी सभी फ़ोन या कंप्यूटर पर आप लॉग आउट हो जाएँगे।')}</p>
        </form>
      )}
    </AuthFrame>
  );
}
