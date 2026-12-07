'use client';
import { useState, type FormEvent } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import { formatINR, paiseToInput, rupeesToPaise } from '@/lib/money';
import type { SettingsOut } from '@/lib/server/serialize';
import { Field, Section, Skeleton, TextField } from '@/components/app/ui';
import { useMutation } from './shared';

export function LibraryTab() {
  const { data } = useApi<{ settings: SettingsOut }>('/api/owner/settings');
  if (!data)
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-72" />
        <Skeleton className="h-48" />
      </div>
    );
  // remount the form whenever fresh settings arrive
  return <LibraryForm key={JSON.stringify(data.settings)} initial={data.settings} />;
}

function LibraryForm({ initial }: { initial: SettingsOut }) {
  const t = useL();
  const { run, busy, fieldErrors } = useMutation();
  const [lib, setLib] = useState(initial.library);
  const [fee, setFee] = useState(paiseToInput(initial.admissionFeePaise));
  const [rules, setRules] = useState(initial.rulesText);
  const [defaultLang, setDefaultLang] = useState(initial.defaultLang);
  const [zones, setZones] = useState(initial.zones);
  const [newZone, setNewZone] = useState('');
  const feePaise = rupeesToPaise(fee || '0');

  const err = (path: string) => {
    const m = fieldErrors[path];
    if (!m) return null;
    if (m === 'invalid_phone') return t('Enter a 10-digit mobile number.', '10 अंकों का मोबाइल नंबर डालें।');
    if (m === 'invalid_upi') return t('A UPI ID looks like name@bank (for example 9876543210@ybl).', 'UPI ID ऐसी दिखती है: name@bank (जैसे 9876543210@ybl)।');
    return t('Please check this.', 'कृपया इसे जाँचें।');
  };
  const set = (k: keyof typeof lib) => (e: { target: { value: string } }) => setLib((l) => ({ ...l, [k]: e.target.value }));

  const addZone = () => {
    const z = newZone.trim();
    if (z && !zones.includes(z) && zones.length < 12) setZones([...zones, z]);
    setNewZone('');
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (feePaise === null) return;
    await run('/api/owner/settings', {
      method: 'PUT',
      body: { library: lib, admissionFeePaise: feePaise, rulesText: rules, defaultLang, zones },
      done: t('Settings saved', 'सेटिंग्स सेव हो गईं'),
      refresh: ['/api/owner/settings', '/api/owner/summary', '/api/public/library'],
    });
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-4" noValidate>
      <Section title={t('Library profile', 'लाइब्रेरी की जानकारी')} sub={t('Shown to students, on receipts and in WhatsApp messages.', 'विद्यार्थियों को, रसीदों पर और WhatsApp संदेशों में दिखती है।')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label={t('Library name', 'लाइब्रेरी का नाम')} value={lib.name} onChange={set('name')} error={err('library.name')} required />
          <TextField label={t('Phone (for calls)', 'फ़ोन (कॉल के लिए)')} type="tel" inputMode="numeric" value={lib.phone} onChange={set('phone')} error={err('library.phone')} />
          <TextField
            label={t('WhatsApp number', 'WhatsApp नंबर')}
            hint={t('Students and admission requests message this number.', 'विद्यार्थी और प्रवेश अनुरोध इसी नंबर पर संदेश भेजेंगे।')}
            type="tel"
            inputMode="numeric"
            value={lib.whatsapp}
            onChange={set('whatsapp')}
            error={err('library.whatsapp')}
          />
          <Field label={t('Address', 'पता')} error={err('library.address')}>
            {(id, d) => <textarea id={id} aria-describedby={d} className="h-input min-h-[88px]" value={lib.address} onChange={set('address')} />}
          </Field>
        </div>
      </Section>

      <Section title={t('UPI payments', 'UPI भुगतान')} sub={t('Students pay you directly by UPI. Free, no payment gateway.', 'विद्यार्थी सीधे आपको UPI से भुगतान करते हैं। निःशुल्क, कोई गेटवे नहीं।')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label={t('UPI ID', 'UPI ID')} placeholder="9876543210@ybl" autoCapitalize="off" autoCorrect="off" value={lib.upiId} onChange={set('upiId')} error={err('library.upiId')} />
          <TextField label={t('Payee name', 'प्राप्तकर्ता का नाम')} hint={t('The name shown in the student’s UPI app.', 'विद्यार्थी के UPI ऐप में दिखने वाला नाम।')} value={lib.upiPayee} onChange={set('upiPayee')} error={err('library.upiPayee')} />
        </div>
      </Section>

      <Section title={t('Admission and rules', 'प्रवेश और नियम')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label={t('Default admission fee (₹)', 'सामान्य प्रवेश शुल्क (₹)')}
            hint={feePaise === null ? undefined : t(`New fee plans start with ${formatINR(feePaise)}.`, `नए फ़ीस प्लान में ${formatINR(feePaise)} पहले से भरा होगा।`)}
            error={feePaise === null ? t('Enter an amount like 200 or 150.50.', '200 या 150.50 जैसी राशि डालें।') : err('admissionFeePaise')}
            inputMode="decimal"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
          />
          <Field label={t('Default language for students', 'विद्यार्थियों की सामान्य भाषा')}>
            {(id) => (
              <select id={id} className="h-input" value={defaultLang} onChange={(e) => setDefaultLang(e.target.value as 'en' | 'hi')}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>
            )}
          </Field>
        </div>
        <div className="mt-4">
          <Field label={t('Library rules', 'लाइब्रेरी के नियम')} hint={t('One rule per line. Students accept these when they apply.', 'हर पंक्ति में एक नियम। प्रवेश के समय विद्यार्थी इन्हें स्वीकार करते हैं।')} error={err('rulesText')}>
            {(id, d) => <textarea id={id} aria-describedby={d} className="h-input min-h-40" value={rules} onChange={(e) => setRules(e.target.value)} />}
          </Field>
        </div>
      </Section>

      <Section title={t('Seat zones', 'सीट ज़ोन')} sub={t('Areas of the hall, for example AC and Non-AC.', 'हॉल के हिस्से, जैसे AC और Non-AC।')}>
        <div className="flex flex-wrap gap-2">
          {zones.map((z) => (
            <span key={z} className="h-chip on">
              {z}
              {zones.length > 1 ? (
                <button type="button" onClick={() => setZones(zones.filter((x) => x !== z))} aria-label={t(`Remove zone ${z}`, `ज़ोन ${z} हटाएँ`)} className="-mr-1 grid h-7 w-7 place-items-center rounded-full">
                  <X size={14} />
                </button>
              ) : null}
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            className="h-input"
            value={newZone}
            onChange={(e) => setNewZone(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addZone();
              }
            }}
            placeholder={t('New zone, e.g. Silent room', 'नया ज़ोन, जैसे साइलेंट रूम')}
            aria-label={t('New zone name', 'नए ज़ोन का नाम')}
            maxLength={30}
          />
          <button type="button" className="h-btn ghost shrink-0" onClick={addZone} disabled={!newZone.trim()}>
            <Plus size={16} /> {t('Add', 'जोड़ें')}
          </button>
        </div>
        <p className="h-sub mt-2 text-xs">{t('Removing a zone does not change seats already in it.', 'ज़ोन हटाने से उसमें पहले से मौजूद सीटें नहीं बदलतीं।')}</p>
      </Section>

      <div className="sticky bottom-20 z-10 flex justify-end md:bottom-4">
        <button type="submit" className="h-btn shadow-lg" disabled={busy || feePaise === null}>
          <Save size={18} /> {busy ? t('Saving…', 'सेव हो रहा है…') : t('Save settings', 'सेटिंग्स सेव करें')}
        </button>
      </div>
    </form>
  );
}
