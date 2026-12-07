'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CalendarCheck, Check, Send } from 'lucide-react';
import { LIBRARY } from '@/content/library';
import { BRAND } from '@/lib/brand';
import { addDays, dayKey, daysBetween, fmtClock, weekKey } from '@/lib/hub/dates';
import { examOf } from '@/lib/hub/exams';
import { useP, useT, useUp } from '@/lib/hub/store';
import type { Member } from '@/lib/hub/types';
import { PageTitle, toast } from '@/components/hub/ui';

const SHIFTS: [string, string, string][] = [['morning', 'Morning', 'सुबह'], ['evening', 'Evening', 'शाम'], ['night', 'Night', 'रात'], ['full', 'Full day', 'पूरा दिन']];

export default function MemberPage() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const m = p.member;
  const today = dayKey();
  const exam = examOf(p.settings.exam);
  const [qr, setQr] = useState('');
  const text = `L4S|${p.name}|${m.id}|${m.seat}|${m.shift}|${m.validTill}`;
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(text, { margin: 1, width: 240, color: { dark: '#000000', light: '#ffffff' } }).then((u) => { if (live) setQr(u); }).catch(() => {});
    return () => { live = false; };
  }, [text]);

  const set = (k: keyof Member, v: string) => up((d) => { d.member[k] = v; });
  const shift = SHIFTS.find((s) => s[0] === m.shift);
  const valid = m.validTill ? daysBetween(today, m.validTill) : null;
  const monthStart = `${today.slice(0, 8)}01`;
  const days = Array.from({ length: daysBetween(monthStart, today) + 1 }, (_, i) => addDays(monthStart, i));
  const present = days.filter((d) => p.attend[d]).length;
  const wk = weekKey();
  const weekly = p.weekly[wk];

  const send = (msg: string) => {
    if (LIBRARY.whatsapp) window.open(`https://wa.me/${LIBRARY.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    else {
      void navigator.clipboard?.writeText(msg).catch(() => {});
      toast(t('Copied. Show it at the library desk.', 'कॉपी हो गया। लाइब्रेरी डेस्क पर दिखाएँ।'));
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title={t('My library card', 'मेरा लाइब्रेरी कार्ड')} sub={t('Fill in your details once. They stay on this device.', 'अपना विवरण एक बार भरें। यह इसी डिवाइस पर रहता है।')} />

      <div className="h-card mb-3 overflow-hidden" style={{ borderColor: 'var(--acc)' }} data-member-card>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.seal} alt="" width={54} height={54} />
          <div className="min-w-0 flex-1"><p className="text-xs font-bold text-[var(--ht2)]">{BRAND.name}</p><p className="truncate text-xl font-extrabold">{p.name}</p><p className="h-sub text-xs">{hi ? exam.hi : exam.en}</p></div>
        </div>
        <div className="mt-3 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr && <img src={qr} alt={t('QR code of this card', 'इस कार्ड का QR कोड')} width={120} height={120} className="rounded-lg" />}
          <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2 text-sm">
            <div><dt className="h-label">{t('Member ID', 'सदस्य ID')}</dt><dd className="font-bold">{m.id || '–'}</dd></div>
            <div><dt className="h-label">{t('Seat', 'सीट')}</dt><dd className="font-bold">{m.seat || '–'}</dd></div>
            <div><dt className="h-label">{t('Shift', 'शिफ़्ट')}</dt><dd className="font-bold">{shift ? shift[hi ? 2 : 1] : '–'}</dd></div>
            <div><dt className="h-label">{t('Valid till', 'मान्य तिथि')}</dt><dd className="font-bold" style={valid !== null && valid < 0 ? { color: 'var(--bad)' } : undefined}>{m.validTill || '–'}</dd></div>
          </dl>
        </div>
        <p className="h-sub mt-3 text-xs">{t('These details are typed in by you and are not checked by the library. Show this card with your receipt if asked.', 'यह विवरण आपने खुद भरा है और लाइब्रेरी द्वारा जाँचा नहीं गया है। माँगे जाने पर यह कार्ड अपनी रसीद के साथ दिखाएँ।')}</p>
      </div>

      <div className="h-card mb-3 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1"><span className="h-label">{t('Member ID', 'सदस्य ID')}</span><input className="h-input" value={m.id} maxLength={20} onChange={(e) => set('id', e.target.value)} data-m="id" /></label>
        <label className="grid gap-1"><span className="h-label">{t('Seat number', 'सीट नंबर')}</span><input className="h-input" value={m.seat} maxLength={10} onChange={(e) => set('seat', e.target.value)} data-m="seat" /></label>
        <div className="grid gap-1 sm:col-span-2"><span className="h-label">{t('Shift', 'शिफ़्ट')}</span><div className="flex flex-wrap gap-2">{SHIFTS.map((s) => <button key={s[0]} className={`h-chip ${m.shift === s[0] ? 'on' : ''}`} aria-pressed={m.shift === s[0]} onClick={() => set('shift', s[0])}>{s[hi ? 2 : 1]}</button>)}</div></div>
        <label className="grid gap-1"><span className="h-label">{t('Membership valid till', 'सदस्यता कब तक मान्य')}</span><input type="date" className="h-input" value={m.validTill} onChange={(e) => set('validTill', e.target.value)} /></label>
        <label className="grid gap-1"><span className="h-label">{t('Next fee due on', 'अगली फ़ीस की तिथि')}</span><input type="date" className="h-input" value={m.feeDue} onChange={(e) => set('feeDue', e.target.value)} data-m="fee" /><span className="h-sub text-xs">{t('The home page reminds you 3 days before.', 'होम पेज 3 दिन पहले याद दिलाएगा।')}</span></label>
      </div>

      <div className="h-card mb-3" data-attendance>
        <div className="flex items-center justify-between gap-3">
          <div><p className="font-extrabold">{t('My attendance', 'मेरी उपस्थिति')}</p><p className="h-sub text-xs">{t(`${present} of ${days.length} days this month`, `इस महीने ${days.length} में से ${present} दिन`)}</p></div>
          {p.attend[today] ? (
            <span className="h-chip on"><Check size={16} /> {t('In today', 'आज उपस्थित')} · {p.attend[today]}</span>
          ) : (
            <button className="h-btn sm" onClick={() => up((d) => { const n = new Date(); d.attend[dayKey()] = `${`${n.getHours()}`.padStart(2, '0')}:${`${n.getMinutes()}`.padStart(2, '0')}`; })} data-checkin><CalendarCheck size={16} /> {t('I am at the library', 'मैं लाइब्रेरी में हूँ')}</button>
          )}
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {days.map((d) => <span key={d} title={d} className="grid aspect-square place-items-center rounded-lg text-xs font-bold" style={p.attend[d] ? { background: 'var(--acc)', color: 'var(--acc-ink)' } : { background: 'var(--hs2)', color: 'var(--ht2)' }}>{Number(d.slice(8))}</span>)}
        </div>
        <p className="h-sub mt-2 text-xs">{t('This is your own record, to see how regular you are.', 'यह आपका अपना रिकॉर्ड है, अपनी नियमितता देखने के लिए।')}</p>
      </div>

      <div className="h-card mb-3" data-weekly-send>
        <p className="font-extrabold">🏆 {t("This week's L4S test", 'इस हफ़्ते का L4S टेस्ट')}</p>
        {weekly ? (
          <>
            <p className="mt-1 text-sm">{t(`Your score: ${weekly.marks}/${weekly.outOf} · ${weekly.right} of ${weekly.n} right · ${fmtClock(weekly.ms)}`, `आपका स्कोर: ${weekly.marks}/${weekly.outOf} · ${weekly.n} में से ${weekly.right} सही · ${fmtClock(weekly.ms)}`)}</p>
            <button className="h-btn mt-3" onClick={() => send(`L4S weekly test (week of ${wk})\nName: ${p.name}\nMember ID: ${m.id || '-'}\nExam: ${examOf(weekly.exam).en}\nScore: ${weekly.marks}/${weekly.outOf}\nRight: ${weekly.right}/${weekly.n}\nTime: ${fmtClock(weekly.ms)}`)} data-send-score><Send size={16} /> {t('Send my score to the library', 'मेरा स्कोर लाइब्रेरी को भेजें')}</button>
            <p className="h-sub mt-2 text-xs">{t('The library puts the rank list on its notice board from the scores students send.', 'विद्यार्थियों के भेजे स्कोर से लाइब्रेरी रैंक सूची सूचना पट पर लगाती है।')}</p>
          </>
        ) : (
          <p className="h-sub mt-1 text-sm">{t('Not taken yet. Start it from the Subjects page. Every L4S student gets the same paper this week.', 'अभी नहीं दिया। इसे विषय पेज से शुरू करें। इस हफ़्ते हर L4S विद्यार्थी को एक ही पेपर मिलता है।')}</p>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button className="h-btn ghost" onClick={() => send(`L4S: seat change request\nName: ${p.name}\nMember ID: ${m.id || '-'}\nCurrent seat: ${m.seat || '-'}\nReason: `)}>{t('Ask for a seat change', 'सीट बदलने का अनुरोध')}</button>
        <button className="h-btn ghost" onClick={() => send(`L4S: leave request\nName: ${p.name}\nMember ID: ${m.id || '-'}\nSeat: ${m.seat || '-'}\nFrom:   To:   \nReason: `)}>{t('Tell the library about leave', 'छुट्टी की सूचना दें')}</button>
      </div>
    </div>
  );
}
