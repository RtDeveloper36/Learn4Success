'use client';
import { useState, type FormEvent } from 'react';
import { IndianRupee, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import { useAppLang } from '@/components/LangDom';
import { formatINR, paiseToInput, rupeesToPaise } from '@/lib/money';
import type { PlanOut, SettingsOut, ShiftOut } from '@/lib/server/serialize';
import { Confirm, Empty, Field, Modal, Section, Skeleton, TextField } from '@/components/app/ui';
import { useMutation } from './shared';

type Months = 1 | 3 | 6 | 12;
type Draft = { id?: string; name: string; shiftId: string | null; months: Months; price: string; admission: string; active: boolean };
const MONTHS: Months[] = [1, 3, 6, 12];

export function monthsLabel(m: number, lang: 'en' | 'hi') {
  if (lang === 'hi') return m === 1 ? '1 महीना' : `${m} महीने`;
  return `${m} month${m === 1 ? '' : 's'}`;
}

export function PlansTab() {
  const t = useL();
  const plansQ = useApi<{ plans: PlanOut[] }>('/api/owner/plans');
  const shiftsQ = useApi<{ shifts: ShiftOut[] }>('/api/owner/shifts');
  const settingsQ = useApi<{ settings: SettingsOut }>('/api/owner/settings');
  const lang = useAppLang();
  const { run, busy, fieldErrors } = useMutation();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [del, setDel] = useState<PlanOut | null>(null);
  const refresh = ['/api/owner/plans', '/api/owner/summary'];
  const shifts = shiftsQ.data?.shifts ?? [];
  const shiftName = (id: string | null) => (id ? (shifts.find((s) => s.id === id)?.name ?? '—') : t('Any shift', 'कोई भी शिफ़्ट'));

  const openNew = () => {
    const firstShift = shifts[0];
    setDraft({ name: firstShift ? `${firstShift.name} · ${t('Monthly', 'मासिक')}` : '', shiftId: firstShift?.id ?? null, months: 1, price: '', admission: paiseToInput(settingsQ.data?.settings.admissionFeePaise ?? 0), active: true });
  };
  const price = draft ? rupeesToPaise(draft.price || 'x') : null;
  const admission = draft ? rupeesToPaise(draft.admission || '0') : null;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || price === null || admission === null) return;
    const body = { name: draft.name, shiftId: draft.shiftId, months: draft.months, pricePaise: price, admissionFeePaise: admission, active: draft.active };
    const r = await run(draft.id ? `/api/owner/plans/${draft.id}` : '/api/owner/plans', { method: draft.id ? 'PATCH' : 'POST', body, done: draft.id ? t('Plan updated', 'प्लान बदल दिया गया') : t('Plan added', 'प्लान जुड़ गया'), refresh });
    if (r) setDraft(null);
  };
  const remove = async () => {
    if (!del) return;
    await run(`/api/owner/plans/${del.id}`, { method: 'DELETE', done: t('Plan deleted', 'प्लान हटा दिया गया'), refresh });
    setDel(null);
  };

  const plans = plansQ.data?.plans;
  return (
    <div className="flex flex-col gap-4">
      <Section
        title={t('Fee plans', 'फ़ीस प्लान')}
        sub={t('What students pay for a shift and a period. Used when you approve admissions and record payments.', 'किसी शिफ़्ट और अवधि के लिए विद्यार्थी की फ़ीस। प्रवेश स्वीकार करने और भुगतान दर्ज करने में काम आती है।')}
        right={
          <button type="button" className="h-btn sm" onClick={openNew} disabled={!shiftsQ.data || !settingsQ.data}>
            <Plus size={16} /> {t('New', 'नया')}
          </button>
        }
      >
        {!plans ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : plans.length === 0 ? (
          <Empty icon={<IndianRupee size={24} />} title={t('No fee plans yet', 'अभी कोई फ़ीस प्लान नहीं')} sub={shifts.length ? t('Create one plan for each shift and period you offer.', 'हर शिफ़्ट और अवधि के लिए एक प्लान बनाएँ।') : t('Create your shifts first, then add plans.', 'पहले शिफ़्ट बनाएँ, फिर प्लान जोड़ें।')} />
        ) : (
          <ul className="flex flex-col gap-2">
            {plans.map((p) => (
              <li key={p.id} className={`h-card-2 flex min-h-16 items-center gap-3 ${p.active ? '' : 'opacity-60'}`}>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">
                    {p.name}
                    {!p.active ? <span className="h-sub ml-2 text-xs font-semibold">({t('off', 'बंद')})</span> : null}
                  </span>
                  <span className="h-sub block text-xs">
                    {shiftName(p.shiftId)} · {monthsLabel(p.months, lang)}
                    {p.admissionFeePaise ? ` · ${t('admission', 'प्रवेश')} ${formatINR(p.admissionFeePaise)}` : ''}
                  </span>
                </span>
                <span className="text-lg font-extrabold tabular-nums">{formatINR(p.pricePaise)}</span>
                <button type="button" className="grid h-11 w-11 place-items-center rounded-full" onClick={() => setDraft({ id: p.id, name: p.name, shiftId: p.shiftId, months: p.months as Months, price: paiseToInput(p.pricePaise), admission: paiseToInput(p.admissionFeePaise), active: p.active })} aria-label={t(`Edit ${p.name}`, `${p.name} बदलें`)}>
                  <Pencil size={17} />
                </button>
                <button type="button" className="grid h-11 w-11 place-items-center rounded-full text-[var(--bad)]" onClick={() => setDel(p)} aria-label={t(`Delete ${p.name}`, `${p.name} हटाएँ`)}>
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? t('Edit fee plan', 'फ़ीस प्लान बदलें') : t('New fee plan', 'नया फ़ीस प्लान')}>
        {draft ? (
          <form onSubmit={save} className="flex flex-col gap-4" noValidate>
            <TextField label={t('Plan name', 'प्लान का नाम')} placeholder={t('e.g. Morning · Monthly', 'जैसे सुबह · मासिक')} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={60} error={fieldErrors.name ? t('Enter a name.', 'नाम डालें।') : null} required />
            <Field label={t('Shift', 'शिफ़्ट')}>
              {(id) => (
                <select id={id} className="h-input" value={draft.shiftId ?? ''} onChange={(e) => setDraft({ ...draft, shiftId: e.target.value || null })}>
                  {shifts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value="">{t('Any shift', 'कोई भी शिफ़्ट')}</option>
                </select>
              )}
            </Field>
            <Field label={t('Period', 'अवधि')}>
              {(id) => (
                <div id={id} className="grid grid-cols-4 gap-2" role="radiogroup">
                  {MONTHS.map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={draft.months === m} className={`h-chip justify-center ${draft.months === m ? 'on' : ''}`} onClick={() => setDraft({ ...draft, months: m })}>
                      {monthsLabel(m, lang)}
                    </button>
                  ))}
                </div>
              )}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <TextField label={t('Fee (₹)', 'फ़ीस (₹)')} inputMode="decimal" placeholder="800" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} error={draft.price && price === null ? t('Enter an amount like 800.', '800 जैसी राशि डालें।') : null} required />
              <TextField label={t('Admission fee (₹)', 'प्रवेश शुल्क (₹)')} inputMode="decimal" value={draft.admission} onChange={(e) => setDraft({ ...draft, admission: e.target.value })} error={admission === null ? t('Enter an amount like 200.', '200 जैसी राशि डालें।') : null} hint={t('One-time, at joining.', 'एक बार, जुड़ते समय।')} />
            </div>
            <label className="flex min-h-11 items-center gap-3 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[var(--acc)]" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
              {t('Offer this plan to new students', 'नए विद्यार्थियों को यह प्लान दें')}
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" className="h-btn ghost" onClick={() => setDraft(null)}>
                {t('Cancel', 'रद्द करें')}
              </button>
              <button type="submit" className="h-btn" disabled={busy || !draft.name.trim() || price === null || admission === null}>
                {t('Save', 'सेव करें')}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Confirm
        open={!!del}
        title={t('Delete this fee plan?', 'यह फ़ीस प्लान हटाएँ?')}
        text={t(`"${del?.name ?? ''}" will be removed. A plan used by a student cannot be deleted; switch it off instead.`, `"${del?.name ?? ''}" हटा दिया जाएगा। जिस प्लान पर कोई विद्यार्थी है, वह नहीं हटेगा; उसे बंद कर दें।`)}
        confirmLabel={t('Delete', 'हटाएँ')}
        busy={busy}
        onConfirm={() => void remove()}
        onClose={() => setDel(null)}
      />
    </div>
  );
}
