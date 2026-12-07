'use client';
import { useState, type FormEvent } from 'react';
import { Clock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import { useAppLang } from '@/components/LangDom';
import { timeLabel } from '@/lib/ist';
import type { ShiftOut } from '@/lib/server/serialize';
import { Confirm, Empty, Field, Modal, Section, Skeleton, TextField } from '@/components/app/ui';
import { SHIFT_COLORS, useMutation } from './shared';

type Draft = { id?: string; name: string; start: string; end: string; allDay: boolean; color: string };

const PRESETS: (Draft & { hi: string })[] = [
  { name: 'Morning', hi: 'सुबह', start: '06:00', end: '14:00', allDay: false, color: '#9AFF01' },
  { name: 'Evening', hi: 'शाम', start: '14:00', end: '22:00', allDay: false, color: '#38BDF8' },
  { name: 'Full day', hi: 'पूरा दिन', start: '06:00', end: '22:00', allDay: false, color: '#FBBF24' },
  { name: '24×7', hi: '24×7', start: '00:00', end: '00:00', allDay: true, color: '#A78BFA' },
];

export function shiftTime(s: Pick<ShiftOut, 'start' | 'end' | 'allDay'>, lang: 'en' | 'hi') {
  return s.allDay ? (lang === 'hi' ? 'दिन-रात, 24 घंटे' : 'Round the clock') : `${timeLabel(s.start, lang)} – ${timeLabel(s.end, lang)}`;
}

export function ShiftsTab() {
  const t = useL();
  const lang = useAppLang();
  const { data } = useApi<{ shifts: ShiftOut[] }>('/api/owner/shifts');
  const { run, busy, fieldErrors } = useMutation();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [del, setDel] = useState<ShiftOut | null>(null);
  const refresh = ['/api/owner/shifts', '/api/owner/summary', '/api/owner/plans'];

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const { id, ...body } = draft;
    const r = await run(id ? `/api/owner/shifts/${id}` : '/api/owner/shifts', { method: id ? 'PATCH' : 'POST', body, done: id ? t('Shift updated', 'शिफ़्ट बदल दी गई') : t('Shift added', 'शिफ़्ट जुड़ गई'), refresh });
    if (r) setDraft(null);
  };
  const addPreset = (p: (typeof PRESETS)[number]) => run('/api/owner/shifts', { method: 'POST', body: { name: lang === 'hi' ? p.hi : p.name, start: p.start, end: p.end, allDay: p.allDay, color: p.color }, done: t('Shift added', 'शिफ़्ट जुड़ गई'), refresh });
  const remove = async () => {
    if (!del) return;
    await run(`/api/owner/shifts/${del.id}`, { method: 'DELETE', done: t('Shift deleted', 'शिफ़्ट हटा दी गई'), refresh });
    setDel(null);
  };

  const shifts = data?.shifts;
  const unusedPresets = PRESETS.filter((p) => !shifts?.some((s) => s.allDay === p.allDay && s.start === p.start && s.end === p.end));

  return (
    <div className="flex flex-col gap-4">
      <Section
        title={t('Shifts', 'शिफ़्ट')}
        sub={t('The study timings you offer. Fee plans and seats are booked per shift.', 'आपके पढ़ाई के समय। फ़ीस प्लान और सीटें शिफ़्ट के अनुसार होती हैं।')}
        right={
          <button type="button" className="h-btn sm" onClick={() => setDraft({ name: '', start: '06:00', end: '14:00', allDay: false, color: SHIFT_COLORS[(shifts?.length ?? 0) % SHIFT_COLORS.length] })}>
            <Plus size={16} /> {t('New', 'नई')}
          </button>
        }
      >
        {!shifts ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : shifts.length === 0 ? (
          <Empty icon={<Clock size={24} />} title={t('No shifts yet', 'अभी कोई शिफ़्ट नहीं')} sub={t('Add one below with a tap, or create your own.', 'नीचे एक टैप में जोड़ें, या अपनी बनाएँ।')} />
        ) : (
          <ul className="flex flex-col gap-2">
            {shifts.map((s) => (
              <li key={s.id} className="h-card-2 flex min-h-16 items-center gap-3">
                <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{s.name}</span>
                  <span className="h-sub block text-xs">{shiftTime(s, lang)}</span>
                </span>
                <button type="button" className="grid h-11 w-11 place-items-center rounded-full" onClick={() => setDraft({ id: s.id, name: s.name, start: s.start, end: s.end, allDay: s.allDay, color: s.color })} aria-label={t(`Edit ${s.name}`, `${s.name} बदलें`)}>
                  <Pencil size={17} />
                </button>
                <button type="button" className="grid h-11 w-11 place-items-center rounded-full text-[var(--bad)]" onClick={() => setDel(s)} aria-label={t(`Delete ${s.name}`, `${s.name} हटाएँ`)}>
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {shifts && unusedPresets.length > 0 ? (
          <div className="mt-4">
            <p className="h-label mb-2">{t('Quick add', 'झटपट जोड़ें')}</p>
            <div className="flex flex-wrap gap-2">
              {unusedPresets.map((p) => (
                <button key={p.name} type="button" className="h-chip" onClick={() => void addPreset(p)} disabled={busy}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} aria-hidden />
                  {lang === 'hi' ? p.hi : p.name} · {shiftTime(p, lang)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </Section>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? t('Edit shift', 'शिफ़्ट बदलें') : t('New shift', 'नई शिफ़्ट')}>
        {draft ? (
          <form onSubmit={save} className="flex flex-col gap-4" noValidate>
            <TextField label={t('Name', 'नाम')} placeholder={t('e.g. Morning', 'जैसे सुबह')} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} error={fieldErrors.name ? t('Enter a name.', 'नाम डालें।') : null} maxLength={40} required />
            <label className="flex min-h-11 items-center gap-3 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[var(--acc)]" checked={draft.allDay} onChange={(e) => setDraft({ ...draft, allDay: e.target.checked })} />
              {t('Open round the clock (24×7)', 'दिन-रात खुली (24×7)')}
            </label>
            {!draft.allDay ? (
              <div className="grid grid-cols-2 gap-3">
                <TextField label={t('Starts', 'शुरू')} type="time" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} required />
                <TextField label={t('Ends', 'खत्म')} type="time" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} error={fieldErrors.end ? t('Start and end cannot be the same.', 'शुरू और खत्म का समय एक नहीं हो सकता।') : null} hint={draft.end < draft.start ? t('Ends the next morning.', 'अगली सुबह खत्म होगी।') : undefined} required />
              </div>
            ) : null}
            <Field label={t('Colour', 'रंग')}>
              {(id) => (
                <div id={id} className="flex flex-wrap gap-2" role="radiogroup">
                  {SHIFT_COLORS.map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={draft.color === c} aria-label={c} onClick={() => setDraft({ ...draft, color: c })} className="grid h-11 w-11 place-items-center rounded-full border-2" style={{ borderColor: draft.color === c ? 'var(--ht)' : 'transparent' }}>
                      <span className="h-7 w-7 rounded-full" style={{ background: c }} />
                    </button>
                  ))}
                </div>
              )}
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" className="h-btn ghost" onClick={() => setDraft(null)}>
                {t('Cancel', 'रद्द करें')}
              </button>
              <button type="submit" className="h-btn" disabled={busy || !draft.name.trim()}>
                {t('Save', 'सेव करें')}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Confirm
        open={!!del}
        title={t('Delete this shift?', 'यह शिफ़्ट हटाएँ?')}
        text={t(`"${del?.name ?? ''}" will be removed. A shift used by a fee plan or a student cannot be deleted.`, `"${del?.name ?? ''}" हटा दी जाएगी। जिस शिफ़्ट का उपयोग किसी फ़ीस प्लान या विद्यार्थी में हो, वह नहीं हटेगी।`)}
        confirmLabel={t('Delete', 'हटाएँ')}
        busy={busy}
        onConfirm={() => void remove()}
        onClose={() => setDel(null)}
      />
    </div>
  );
}
