'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { Armchair, Plus, Trash2 } from 'lucide-react';
import { useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import type { SeatOut, SettingsOut } from '@/lib/server/serialize';
import { Confirm, Empty, Field, Modal, Section, Skeleton, TextField } from '@/components/app/ui';
import { useMutation } from './shared';

export function SeatsTab() {
  const t = useL();
  const seatsQ = useApi<{ seats: SeatOut[] }>('/api/owner/seats');
  const settingsQ = useApi<{ settings: SettingsOut }>('/api/owner/settings');
  const zones = settingsQ.data?.settings.zones ?? [];
  const { run, busy, fieldErrors } = useMutation();
  const refresh = ['/api/owner/seats', '/api/owner/summary'];

  const seats = seatsQ.data?.seats;
  const nextFrom = useMemo(() => {
    const nums = (seats ?? []).map((s) => Number(s.number)).filter(Number.isFinite);
    return nums.length ? Math.max(...nums) + 1 : 1;
  }, [seats]);

  const [bulk, setBulk] = useState<{ prefix: string; from: string; to: string; zone: string; girlsOnly: boolean } | null>(null);
  const [edit, setEdit] = useState<SeatOut | null>(null);
  const [del, setDel] = useState<SeatOut | null>(null);

  const openBulk = () => setBulk({ prefix: '', from: String(nextFrom), to: String(nextFrom + 19), zone: zones[0] ?? 'AC', girlsOnly: false });
  const from = Number(bulk?.from);
  const to = Number(bulk?.to);
  const bulkCount = bulk && Number.isInteger(from) && Number.isInteger(to) && to >= from ? to - from + 1 : 0;

  const addBulk = async (e: FormEvent) => {
    e.preventDefault();
    if (!bulk) return;
    const r = await run<{ added: number; skipped: number }>('/api/owner/seats', {
      method: 'POST',
      body: { prefix: bulk.prefix, from, to, zone: bulk.zone, girlsOnly: bulk.girlsOnly },
      done: t('Seats added', 'सीटें जुड़ गईं'),
      refresh,
    });
    if (r) setBulk(null);
  };
  const saveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const r = await run(`/api/owner/seats/${edit.id}`, { method: 'PATCH', body: { number: edit.number, zone: edit.zone, girlsOnly: edit.girlsOnly, active: edit.active }, done: t('Seat updated', 'सीट बदल दी गई'), refresh });
    if (r) setEdit(null);
  };
  const remove = async () => {
    if (!del) return;
    const r = await run(`/api/owner/seats/${del.id}`, { method: 'DELETE', done: t('Seat deleted', 'सीट हटा दी गई'), refresh });
    setDel(null);
    if (r) setEdit(null);
  };

  const byZone = useMemo(() => {
    const m = new Map<string, SeatOut[]>();
    for (const s of seats ?? []) m.set(s.zone, [...(m.get(s.zone) ?? []), s]);
    return [...m.entries()];
  }, [seats]);
  const activeCount = (seats ?? []).filter((s) => s.active).length;

  return (
    <div className="flex flex-col gap-4">
      <Section
        title={t('Seats', 'सीटें')}
        sub={seats ? t(`${activeCount} seats in use. Tap a seat to change it.`, `${activeCount} सीटें उपयोग में। बदलने के लिए सीट पर टैप करें।`) : undefined}
        right={
          <button type="button" className="h-btn sm" onClick={openBulk} disabled={!settingsQ.data}>
            <Plus size={16} /> {t('Add seats', 'सीटें जोड़ें')}
          </button>
        }
      >
        {!seats ? (
          <Skeleton className="h-40" />
        ) : seats.length === 0 ? (
          <Empty icon={<Armchair size={24} />} title={t('No seats yet', 'अभी कोई सीट नहीं')} sub={t('Add all your seats at once, for example 1 to 40.', 'सारी सीटें एक साथ जोड़ें, जैसे 1 से 40।')} action={<button type="button" className="h-btn sm" onClick={openBulk} disabled={!settingsQ.data}><Plus size={16} /> {t('Add seats', 'सीटें जोड़ें')}</button>} />
        ) : (
          <div className="flex flex-col gap-5">
            {byZone.map(([zone, list]) => (
              <div key={zone}>
                <p className="h-label mb-2">
                  {zone} · {list.length}
                </p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(56px,1fr))] gap-2">
                  {list.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setEdit(s)}
                      className={`relative grid min-h-14 place-items-center rounded-2xl border text-sm font-extrabold ${s.active ? 'border-[var(--hl)] bg-[var(--hs2)]' : 'border-dashed border-[var(--hl)] text-[var(--ht2)] line-through'}`}
                      aria-label={t(`Seat ${s.number}${s.girlsOnly ? ', girls’ section' : ''}${s.active ? '' : ', out of use'}`, `सीट ${s.number}${s.girlsOnly ? ', लड़कियों का भाग' : ''}${s.active ? '' : ', उपयोग से बाहर'}`)}
                    >
                      {s.number}
                      {s.girlsOnly ? <span className="absolute top-1 right-1.5 text-[0.6rem] text-[#f472b6]" aria-hidden>♀</span> : null}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className="h-sub text-xs">{t('♀ = girls’ section. Crossed out = out of use. The seat map with students comes with the Students section.', '♀ = लड़कियों का भाग। कटी हुई = उपयोग से बाहर। विद्यार्थियों के साथ सीट मैप, विद्यार्थी भाग के साथ आएगा।')}</p>
          </div>
        )}
      </Section>

      <Modal open={!!bulk} onClose={() => setBulk(null)} title={t('Add seats', 'सीटें जोड़ें')}>
        {bulk ? (
          <form onSubmit={addBulk} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-3 gap-3">
              <TextField label={t('Prefix', 'शुरुआत')} hint={t('optional, e.g. A-', 'वैकल्पिक, जैसे A-')} value={bulk.prefix} onChange={(e) => setBulk({ ...bulk, prefix: e.target.value.toUpperCase() })} maxLength={6} />
              <TextField label={t('From', 'से')} inputMode="numeric" value={bulk.from} onChange={(e) => setBulk({ ...bulk, from: e.target.value.replace(/\D/g, '') })} />
              <TextField label={t('To', 'तक')} inputMode="numeric" value={bulk.to} onChange={(e) => setBulk({ ...bulk, to: e.target.value.replace(/\D/g, '') })} error={fieldErrors.to ? t('At most 300 at a time.', 'एक बार में अधिकतम 300।') : null} />
            </div>
            <Field label={t('Zone', 'ज़ोन')}>
              {(id) => (
                <select id={id} className="h-input" value={bulk.zone} onChange={(e) => setBulk({ ...bulk, zone: e.target.value })}>
                  {zones.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <label className="flex min-h-11 items-center gap-3 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[var(--acc)]" checked={bulk.girlsOnly} onChange={(e) => setBulk({ ...bulk, girlsOnly: e.target.checked })} />
              {t('Girls’ section', 'लड़कियों का भाग')}
            </label>
            <p className="h-sub text-sm">
              {bulkCount > 0
                ? t(`Adds ${bulkCount} seats: ${bulk.prefix}${from} to ${bulk.prefix}${to}. Numbers that already exist are skipped.`, `${bulkCount} सीटें जुड़ेंगी: ${bulk.prefix}${from} से ${bulk.prefix}${to}। जो नंबर पहले से हैं, वे छोड़ दिए जाएँगे।`)
                : t('Enter a range, for example 1 to 40.', 'सीमा डालें, जैसे 1 से 40।')}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" className="h-btn ghost" onClick={() => setBulk(null)}>
                {t('Cancel', 'रद्द करें')}
              </button>
              <button type="submit" className="h-btn" disabled={busy || bulkCount < 1 || bulkCount > 300}>
                {t('Add', 'जोड़ें')}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={t(`Seat ${edit?.number ?? ''}`, `सीट ${edit?.number ?? ''}`)}>
        {edit ? (
          <form onSubmit={saveEdit} className="flex flex-col gap-4" noValidate>
            <TextField label={t('Seat number', 'सीट नंबर')} value={edit.number} onChange={(e) => setEdit({ ...edit, number: e.target.value.toUpperCase() })} maxLength={12} error={fieldErrors.number ? t('Letters, digits and - only.', 'केवल अक्षर, अंक और -')  : null} />
            <Field label={t('Zone', 'ज़ोन')}>
              {(id) => (
                <select id={id} className="h-input" value={edit.zone} onChange={(e) => setEdit({ ...edit, zone: e.target.value })}>
                  {[...new Set([...zones, edit.zone])].map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <label className="flex min-h-11 items-center gap-3 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[var(--acc)]" checked={edit.girlsOnly} onChange={(e) => setEdit({ ...edit, girlsOnly: e.target.checked })} />
              {t('Girls’ section', 'लड़कियों का भाग')}
            </label>
            <label className="flex min-h-11 items-center gap-3 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[var(--acc)]" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />
              {t('In use', 'उपयोग में')}
            </label>
            <div className="flex items-center justify-between gap-2">
              <button type="button" className="h-btn danger" onClick={() => setDel(edit)}>
                <Trash2 size={16} /> {t('Delete', 'हटाएँ')}
              </button>
              <div className="flex gap-2">
                <button type="button" className="h-btn ghost" onClick={() => setEdit(null)}>
                  {t('Cancel', 'रद्द करें')}
                </button>
                <button type="submit" className="h-btn" disabled={busy || !edit.number.trim()}>
                  {t('Save', 'सेव करें')}
                </button>
              </div>
            </div>
          </form>
        ) : null}
      </Modal>

      <Confirm
        open={!!del}
        title={t('Delete this seat?', 'यह सीट हटाएँ?')}
        text={t(`Seat ${del?.number ?? ''} will be removed. A seat with a student on it cannot be deleted; switch off "In use" instead.`, `सीट ${del?.number ?? ''} हटा दी जाएगी। जिस सीट पर विद्यार्थी है, वह नहीं हटेगी; उसके बजाय "उपयोग में" बंद करें।`)}
        confirmLabel={t('Delete', 'हटाएँ')}
        busy={busy}
        onConfirm={() => void remove()}
        onClose={() => setDel(null)}
      />
    </div>
  );
}
