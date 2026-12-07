'use client';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { LogIn, MessageCircle } from 'lucide-react';
import { api, ApiError, useApi } from '@/lib/client/api';
import { errorText } from '@/lib/client/errors';
import { useL } from '@/lib/client/i18n';
import { useAppLang } from '@/components/LangDom';
import { safeNext } from '@/lib/auth/routes';
import type { Role } from '@/lib/auth/token';
import { normalizeMobile } from '@/lib/phone';
import { waLink } from '@/lib/whatsapp';
import { PasswordField, TextField } from '@/components/app/ui';
import { AuthFrame } from './AuthFrame';

export function LoginForm() {
  const t = useL();
  const lang = useAppLang();
  const params = useSearchParams();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lib = useApi<{ name: string; whatsapp: string }>('/api/public/library', 300_000);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!normalizeMobile(phone)) return setError(errorText('invalid_phone', lang));
    setBusy(true);
    try {
      const r = await api<{ user: { role: Role }; home: string }>('/api/auth/login', { body: { phone, password } });
      location.href = r.home === '/change-password' ? r.home : safeNext(params.get('next'), r.user.role);
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'server_error';
      setError(errorText(code, lang));
      setBusy(false);
    }
  };

  const typed = normalizeMobile(phone);
  const forgotText = t(
    `Namaste 🙏 I forgot my password for the ${lib.data?.name ?? 'library'} app. My mobile number is ${typed ?? '__________'}. Please reset it.`,
    `नमस्ते 🙏 मैं ${lib.data?.name ?? 'लाइब्रेरी'} ऐप का पासवर्ड भूल गया/गई हूँ। मेरा मोबाइल नंबर ${typed ?? '__________'} है। कृपया पासवर्ड रीसेट कर दें।`,
  );
  const forgot = lib.data?.whatsapp ? waLink(lib.data.whatsapp, forgotText) : null;

  return (
    <AuthFrame title={t('Log in', 'लॉगिन करें')} sub={t('Students and the library owner log in here.', 'विद्यार्थी और लाइब्रेरी मालिक यहाँ लॉगिन करें।')}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <TextField
          label={t('Mobile number', 'मोबाइल नंबर')}
          hint={t('10 digits, the number you gave the library', '10 अंक, जो नंबर आपने लाइब्रेरी को दिया है')}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <PasswordField label={t('Password', 'पासवर्ड')} value={password} onChange={setPassword} autoComplete="current-password" />
        {error ? (
          <p className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="h-btn mt-1" disabled={busy || !phone || !password}>
          <LogIn size={18} /> {busy ? t('Logging in…', 'लॉगिन हो रहा है…') : t('Log in', 'लॉगिन करें')}
        </button>
      </form>

      <div className="mt-6 border-t border-[var(--hl)] pt-5">
        <p className="text-sm font-bold">{t('Forgot your password?', 'पासवर्ड भूल गए?')}</p>
        <p className="h-sub mt-1 text-xs">
          {t('Send a WhatsApp message to the library. The owner will reset it and send you a new temporary password.', 'लाइब्रेरी को WhatsApp संदेश भेजें। मालिक पासवर्ड रीसेट करके आपको नया अस्थायी पासवर्ड भेजेंगे।')}
        </p>
        {forgot ? (
          <a href={forgot} target="_blank" rel="noopener noreferrer" className="h-btn ghost mt-3 w-full">
            <MessageCircle size={18} /> {t('Ask the owner on WhatsApp', 'WhatsApp पर मालिक से कहें')}
          </a>
        ) : (
          <p className="h-sub mt-3 text-xs">{t('Please ask at the library desk.', 'कृपया लाइब्रेरी डेस्क पर पूछें।')}</p>
        )}
      </div>
    </AuthFrame>
  );
}
