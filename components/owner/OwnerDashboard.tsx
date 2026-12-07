'use client';
import Link from 'next/link';
import { Armchair, ArrowRight, Check, Circle, Clock, IndianRupee, Store, Users, Wallet, type LucideIcon } from 'lucide-react';
import { useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import { PageTitle, Skeleton } from '@/components/app/ui';

interface Summary {
  libraryName: string;
  counts: { shifts: number; seats: number; plans: number; activeStudents: number; pendingRequests: number };
  setup: { profile: boolean; upi: boolean; shifts: boolean; seats: boolean; plans: boolean };
}

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number | string }) {
  return (
    <div className="h-card flex items-center gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--acc-soft)] text-[var(--acc)]">
        <Icon size={20} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-2xl font-extrabold tabular-nums">{value}</span>
        <span className="h-sub block text-xs">{label}</span>
      </span>
    </div>
  );
}

export function OwnerDashboard() {
  const t = useL();
  const { data, error, reload } = useApi<Summary>('/api/owner/summary');

  const greeting = (() => {
    const h = Number(new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
    if (h < 12) return t('Good morning', 'सुप्रभात');
    if (h < 17) return t('Good afternoon', 'नमस्कार');
    return t('Good evening', 'शुभ संध्या');
  })();

  const steps = data
    ? [
        { done: data.setup.profile, en: 'Add the library address and WhatsApp number', hi: 'लाइब्रेरी का पता और WhatsApp नंबर जोड़ें', tab: 'library', icon: Store },
        { done: data.setup.upi, en: 'Add your UPI ID so students can pay you directly', hi: 'अपनी UPI ID जोड़ें ताकि विद्यार्थी सीधे भुगतान कर सकें', tab: 'library', icon: Wallet },
        { done: data.setup.shifts, en: 'Create your shifts (e.g. Morning 6–2, Evening 2–10)', hi: 'अपनी शिफ़्ट बनाएँ (जैसे सुबह 6–2, शाम 2–10)', tab: 'shifts', icon: Clock },
        { done: data.setup.seats, en: 'Add your seats', hi: 'अपनी सीटें जोड़ें', tab: 'seats', icon: Armchair },
        { done: data.setup.plans, en: 'Create fee plans', hi: 'फ़ीस प्लान बनाएँ', tab: 'plans', icon: IndianRupee },
      ]
    : [];
  const left = steps.filter((s) => !s.done).length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <PageTitle title={`${greeting} 🙏`} sub={data?.libraryName ?? t('Your library at a glance', 'आपकी लाइब्रेरी एक नज़र में')} />

      {error ? (
        <div className="h-card flex flex-col items-start gap-3">
          <p className="font-bold">{t('Could not load the dashboard.', 'डैशबोर्ड लोड नहीं हो सका।')}</p>
          <button type="button" className="h-btn sm" onClick={() => void reload()}>
            {t('Retry', 'फिर कोशिश करें')}
          </button>
        </div>
      ) : !data ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[78px]" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon={Users} label={t('Active students', 'सक्रिय विद्यार्थी')} value={data.counts.activeStudents} />
            <Stat icon={Armchair} label={t('Seats', 'सीटें')} value={data.counts.seats} />
            <Stat icon={Clock} label={t('Shifts', 'शिफ़्ट')} value={data.counts.shifts} />
            <Stat icon={IndianRupee} label={t('Fee plans', 'फ़ीस प्लान')} value={data.counts.plans} />
          </div>

          {left > 0 ? (
            <section className="h-card h-rise" aria-labelledby="setup-title">
              <h2 id="setup-title" className="text-lg font-extrabold">
                {t('Set up your library', 'अपनी लाइब्रेरी सेट करें')}
              </h2>
              <p className="h-sub mt-0.5">{t(`${steps.length - left} of ${steps.length} done. These take about 5 minutes.`, `${steps.length} में से ${steps.length - left} पूरे। इनमें लगभग 5 मिनट लगते हैं।`)}</p>
              <ul className="mt-4 flex flex-col gap-2">
                {steps.map((s) => (
                  <li key={s.en}>
                    <Link href={`/owner/settings?tab=${s.tab}`} className="h-card-2 flex min-h-12 items-center gap-3">
                      {s.done ? (
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--ok-soft)] text-[var(--ok)]" aria-label={t('Done', 'पूरा')}>
                          <Check size={16} />
                        </span>
                      ) : (
                        <span className="grid h-7 w-7 place-items-center text-[var(--ht2)]" aria-label={t('To do', 'बाकी')}>
                          <Circle size={20} />
                        </span>
                      )}
                      <span className={`flex-1 text-sm font-semibold ${s.done ? 'text-[var(--ht2)] line-through' : ''}`}>{t(s.en, s.hi)}</span>
                      <ArrowRight size={16} className="text-[var(--ht2)]" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="h-card h-rise flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--ok-soft)] text-[var(--ok)]">
                <Check size={20} />
              </span>
              <div>
                <p className="font-extrabold">{t('Your library is set up', 'आपकी लाइब्रेरी तैयार है')}</p>
                <p className="h-sub text-sm">{t('Shifts, seats and fee plans are ready. You can change them any time in Settings.', 'शिफ़्ट, सीटें और फ़ीस प्लान तैयार हैं। इन्हें सेटिंग्स में कभी भी बदल सकते हैं।')}</p>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
