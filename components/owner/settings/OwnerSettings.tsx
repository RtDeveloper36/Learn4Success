'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Armchair, Clock, IndianRupee, Store, UserCog } from 'lucide-react';
import { useL } from '@/lib/client/i18n';
import { PageTitle } from '@/components/app/ui';
import { LibraryTab } from './LibraryTab';
import { ShiftsTab } from './ShiftsTab';
import { SeatsTab } from './SeatsTab';
import { PlansTab } from './PlansTab';
import { AccountTab } from './AccountTab';

const TABS = [
  { id: 'library', en: 'Library', hi: 'लाइब्रेरी', icon: Store },
  { id: 'shifts', en: 'Shifts', hi: 'शिफ़्ट', icon: Clock },
  { id: 'seats', en: 'Seats', hi: 'सीटें', icon: Armchair },
  { id: 'plans', en: 'Fee plans', hi: 'फ़ीस प्लान', icon: IndianRupee },
  { id: 'account', en: 'Account', hi: 'खाता', icon: UserCog },
] as const;
type TabId = (typeof TABS)[number]['id'];

export function OwnerSettings() {
  const t = useL();
  const router = useRouter();
  const params = useSearchParams();
  const tab: TabId = TABS.some((x) => x.id === params.get('tab')) ? (params.get('tab') as TabId) : 'library';

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <PageTitle title={t('Settings', 'सेटिंग्स')} sub={t('Library details, shifts, seats, fee plans and your account', 'लाइब्रेरी की जानकारी, शिफ़्ट, सीटें, फ़ीस प्लान और आपका खाता')} />
      <div className="h-scroll sticky top-[57px] z-20 -mx-4 flex gap-2 bg-[var(--hb)] px-4 py-2 md:static md:mx-0 md:px-0" role="tablist" aria-label={t('Settings sections', 'सेटिंग्स के भाग')}>
        {TABS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={`h-chip ${tab === x.id ? 'on' : ''}`} onClick={() => router.replace(`/owner/settings?tab=${x.id}`, { scroll: false })}>
            <x.icon size={15} aria-hidden /> {t(x.en, x.hi)}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === 'library' && <LibraryTab />}
        {tab === 'shifts' && <ShiftsTab />}
        {tab === 'seats' && <SeatsTab />}
        {tab === 'plans' && <PlansTab />}
        {tab === 'account' && <AccountTab />}
      </div>
    </div>
  );
}
