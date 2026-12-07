'use client';
import Link from 'next/link';
import { useState } from 'react';
import { KeyRound, LogOut, Phone } from 'lucide-react';
import { api, useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import { formatMobile } from '@/lib/phone';
import { Confirm, Section, ThemeToggle, LangSwitch, toast } from '@/components/app/ui';

export function AccountTab() {
  const t = useL();
  const me = useApi<{ user: { phone: string } }>('/api/auth/me');
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);

  const logoutAll = async () => {
    setBusy(true);
    try {
      await api('/api/auth/logout-all', { method: 'POST' });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after a session change clears cached private data
      location.href = '/login';
    } catch {
      toast(t('Could not log out. Please try again.', 'लॉग आउट नहीं हो सका। फिर कोशिश करें।'));
      setBusy(false);
      setAsk(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Section title={t('Your account', 'आपका खाता')}>
        <div className="h-card-2 flex items-center gap-3">
          <Phone size={18} className="text-[var(--ht2)]" aria-hidden />
          <span className="flex-1">
            <span className="h-sub block text-xs">{t('Login mobile number', 'लॉगिन मोबाइल नंबर')}</span>
            <span className="font-bold tabular-nums">{me.data ? formatMobile(me.data.user.phone) : '…'}</span>
          </span>
        </div>
        <p className="h-sub mt-2 text-xs">{t('This number comes from OWNER_PHONE in Netlify and was set when the app first started.', 'यह नंबर Netlify के OWNER_PHONE से आता है और ऐप के पहली बार चलने पर तय हुआ था।')}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link href="/change-password" className="h-btn ghost">
            <KeyRound size={17} /> {t('Change password', 'पासवर्ड बदलें')}
          </Link>
          <button type="button" className="h-btn danger" onClick={() => setAsk(true)}>
            <LogOut size={17} /> {t('Log out all devices', 'सभी डिवाइस से लॉग आउट')}
          </button>
        </div>
      </Section>

      <Section title={t('Look and language', 'रूप और भाषा')}>
        <div className="flex items-center justify-between gap-3">
          <LangSwitch />
          <ThemeToggle />
        </div>
      </Section>

      <Confirm
        open={ask}
        title={t('Log out everywhere?', 'हर जगह से लॉग आउट करें?')}
        text={t('You will be logged out on this and every other phone or computer, and must log in again.', 'आप इस और बाकी सभी फ़ोन या कंप्यूटर से लॉग आउट हो जाएँगे, और फिर से लॉगिन करना होगा।')}
        confirmLabel={t('Log out all', 'सब से लॉग आउट')}
        busy={busy}
        onConfirm={() => void logoutAll()}
        onClose={() => setAsk(false)}
      />
    </div>
  );
}
