'use client';

import { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { dayKey } from '@/lib/hub/dates';
import { useHub, useP, useT, useUp } from '@/lib/hub/store';
import { PageTitle, toast } from '@/components/hub/ui';

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hl)] py-3 last:border-0">
      <div className="min-w-0"><p className="font-semibold">{label}</p>{sub && <p className="h-sub text-xs">{sub}</p>}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Opt({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button className={`h-chip ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on}>{children}</button>;
}

export default function SettingsPage() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const removeProfile = useHub((s) => s.removeProfile);
  const importProfile = useHub((s) => s.importProfile);
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(p.name);
  const [confirm, setConfirm] = useState(false);
  const s = p.settings;
  const backup = () => {
    const blob = new Blob([JSON.stringify({ app: 'l4s-study-hub', version: 1, profile: p }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `L4S-StudyHub-${p.name.replace(/\s+/g, '-')}-${dayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    up((d) => { d.lastBackup = dayKey(); });
  };
  const restore = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (data?.app !== 'l4s-study-hub' || !importProfile(data.profile)) throw new Error('bad file');
      toast(t('Backup restored', 'बैकअप वापस आ गया'));
    } catch {
      toast(t('This file is not a Study Hub backup.', 'यह फ़ाइल Study Hub का बैकअप नहीं है।'));
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title={t('Settings', 'सेटिंग्स')} />

      <div className="h-card mb-3">
        <p className="h-label mb-1">{t('Profile', 'प्रोफ़ाइल')}</p>
        <Row label={t('Name', 'नाम')}>
          <input className="h-input" style={{ width: '12rem' }} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && up((d) => { d.name = name.trim(); })} aria-label={t('Name', 'नाम')} />
        </Row>
        <Row label={t('PIN', 'PIN')} sub={t('4 digits. Leave empty for no PIN.', '4 अंक। PIN न चाहिए तो खाली छोड़ें।')}>
          <input className="h-input" style={{ width: '7rem' }} inputMode="numeric" placeholder="••••" defaultValue={p.pin} onBlur={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length === 4 || v.length === 0) up((d) => { d.pin = v; }); else e.target.value = p.pin; }} aria-label="PIN" />
        </Row>
      </div>

      <div className="h-card mb-3">
        <p className="h-label mb-1">{t('Comfort', 'सुविधा')}</p>
        <Row label={t('Language', 'भाषा')}>
          <Opt on={s.lang === 'en'} onClick={() => up((d) => { d.settings.lang = 'en'; })}>English</Opt>
          <Opt on={s.lang === 'hi'} onClick={() => up((d) => { d.settings.lang = 'hi'; })}>हिन्दी</Opt>
        </Row>
        <Row label={t('Theme', 'थीम')}>
          <Opt on={s.theme === 'dark'} onClick={() => up((d) => { d.settings.theme = 'dark'; })}>{t('Dark', 'डार्क')}</Opt>
          <Opt on={s.theme === 'light'} onClick={() => up((d) => { d.settings.theme = 'light'; })}>{t('Light', 'लाइट')}</Opt>
        </Row>
        <Row label={t('Text size', 'अक्षर का आकार')}>
          {[t('Small', 'छोटा'), t('Normal', 'सामान्य'), t('Large', 'बड़ा')].map((l, i) => <Opt key={i} on={s.text === i} onClick={() => up((d) => { d.settings.text = i as 0 | 1 | 2; })}>{l}</Opt>)}
        </Row>
        <Row label={t('Sound and vibration', 'आवाज़ और कंपन')} sub={t('Keep off inside the library (silent zone).', 'लाइब्रेरी के अंदर बंद रखें (शांत क्षेत्र)।')}>
          <Opt on={s.sound} onClick={() => up((d) => { d.settings.sound = true; })}>{t('On', 'चालू')}</Opt>
          <Opt on={!s.sound} onClick={() => up((d) => { d.settings.sound = false; })}>{t('Off', 'बंद')}</Opt>
        </Row>
        <Row label={t('Reduce motion', 'एनिमेशन कम करें')} sub={t('Stops floating pieces and other animation.', 'तैरते टुकड़े और अन्य एनिमेशन रोकता है।')}>
          <Opt on={s.calm} onClick={() => up((d) => { d.settings.calm = true; })}>{t('On', 'चालू')}</Opt>
          <Opt on={!s.calm} onClick={() => up((d) => { d.settings.calm = false; })}>{t('Off', 'बंद')}</Opt>
        </Row>
      </div>

      <div className="h-card mb-3">
        <p className="h-label mb-2">{t('Daily question target', 'रोज़ के प्रश्नों का लक्ष्य')}</p>
        <div className="mb-4 flex gap-2" data-goal>
          {[30, 60, 100].map((g) => <button key={g} className={`h-chip ${p.settings.goal === g ? 'on' : ''}`} aria-pressed={p.settings.goal === g} onClick={() => up((d) => { d.settings.goal = g; })}>{g}</button>)}
        </div>
        <p className="h-label mb-1">{t('Backup', 'बैकअप')}</p>
        <p className="h-sub mb-3">{t('Your data lives only in this browser on this device. Download a backup to move it to another phone or computer.', 'आपका डेटा केवल इसी डिवाइस के इसी ब्राउज़र में रहता है। दूसरे फ़ोन या कंप्यूटर पर ले जाने के लिए बैकअप डाउनलोड करें।')}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button className="h-btn ghost" onClick={backup}><Download size={17} /> {t('Download my backup', 'मेरा बैकअप डाउनलोड करें')}</button>
          <button className="h-btn ghost" onClick={() => fileRef.current?.click()}><Upload size={17} /> {t('Restore backup', 'बैकअप वापस लाएँ')}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = ''; }} />
        </div>
      </div>

      <div className="h-card">
        <p className="h-label mb-2">{t('Danger zone', 'सावधानी')}</p>
        {confirm ? (
          <div className="grid gap-2">
            <p className="text-sm font-semibold">{t(`Delete "${p.name}" and all its progress from this device? This cannot be undone.`, `"${p.name}" और उसकी पूरी प्रगति इस डिवाइस से हटाएँ? यह वापस नहीं होगा।`)}</p>
            <div className="grid grid-cols-2 gap-2">
              <button className="h-btn ghost" onClick={() => setConfirm(false)}>{t('Cancel', 'रद्द करें')}</button>
              <button className="h-btn danger" onClick={() => removeProfile(p.id)}>{t('Yes, delete', 'हाँ, हटाएँ')}</button>
            </div>
          </div>
        ) : (
          <button className="h-btn danger" onClick={() => setConfirm(true)}><Trash2 size={17} /> {t('Delete this profile', 'यह प्रोफ़ाइल हटाएँ')}</button>
        )}
      </div>
    </div>
  );
}
