'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Pause, Play, RotateCcw, Smartphone, X } from 'lucide-react';
import { fmtClock } from '@/lib/hub/dates';
import { pauseTimer, resetTimer, startTimer, timeLeft } from '@/lib/hub/timer';
import { useP, useT, useUp } from '@/lib/hub/store';
import { Modal, Ring } from './ui';

export function FocusTimer() {
  const p = useP();
  const up = useUp();
  const t = useT();
  const tm = p.timer;
  const [now, setNow] = useState(() => Date.now());
  const [full, setFull] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (!tm.running) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [tm.running]);

  const total = (tm.phase === 'focus' ? tm.focusMin : tm.breakMin) * 60000;
  const left = timeLeft(p, tm.running ? now : undefined);
  const task = p.tasks.find((x) => x.id === tm.taskId);
  const label = tm.phase === 'focus' ? t('Focus', 'फ़ोकस') : t('Break', 'ब्रेक');

  const controls = (
    <div className="flex items-center justify-center gap-2">
      {tm.running ? (
        <button className="h-btn" onClick={() => up(pauseTimer)}><Pause size={18} /> {t('Pause', 'रोकें')}</button>
      ) : (
        <button className="h-btn" onClick={() => (tm.phase === 'focus' && left >= total ? setAway(true) : up((d) => startTimer(d)))} data-timer="start"><Play size={18} /> {left < total ? t('Resume', 'जारी रखें') : t('Start', 'शुरू करें')}</button>
      )}
      <button className="h-btn ghost" onClick={() => up(resetTimer)} aria-label={t('Reset', 'रीसेट')}><RotateCcw size={18} /></button>
    </div>
  );

  const awayModal = (
    <Modal open={away} onClose={() => setAway(false)} title={t('Before you start', 'शुरू करने से पहले')}>
      <div className="grid gap-3 text-center" data-phone-away>
        <Smartphone size={44} className="h-acc mx-auto" />
        <p className="text-lg font-extrabold">{t('Put your phone in your bag, screen down.', 'फ़ोन बैग में रखें, स्क्रीन नीचे की ओर।')}</p>
        <p className="h-sub">{t('A phone on the desk takes away attention even when it is silent. The timer keeps running, and you will get a soft sound at the end if sound is on in Settings.', 'मेज़ पर रखा फ़ोन साइलेंट होने पर भी ध्यान खींचता है। टाइमर चलता रहेगा, और सेटिंग्स में ध्वनि चालू हो तो अंत में हल्की आवाज़ आएगी।')}</p>
        <button className="h-btn" onClick={() => { setAway(false); setFull(true); up((d) => startTimer(d)); }} data-phone-away-start><Play size={18} /> {t('Phone is away. Start', 'फ़ोन दूर है। शुरू करें')}</button>
      </div>
    </Modal>
  );

  if (full) {
    return (
      // Rendered at the top of the Study Hub (not inside the animated page) so it covers the header and tabs.
      // The background stays solid black; while focusing, the timer itself is dimmed to save the eyes and battery.
      createPortal(
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black p-6" data-focus-full>
          <button className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-[var(--hs2)]" onClick={() => setFull(false)} aria-label={t('Close', 'बंद करें')}><X size={18} /></button>
          <div className="flex flex-col items-center gap-6 transition-opacity duration-700" style={{ opacity: tm.running && tm.phase === 'focus' ? 0.55 : 1 }}>
            <p className="h-label h-acc">{label}{task ? ` · ${task.title}` : ''}</p>
            <Ring value={1 - left / total} size={260} stroke={14} color={tm.phase === 'focus' ? 'var(--acc)' : 'var(--ok)'}>
              <span className="h-math text-6xl" role="timer">{fmtClock(left)}</span>
            </Ring>
            {controls}
          </div>
        </div>,
        document.querySelector('.hub') ?? document.body,
      )
    );
  }

  return (
    <div className="h-card">
      {awayModal}
      <div className="flex items-center gap-4">
        <Ring value={1 - left / total} size={96} stroke={9} color={tm.phase === 'focus' ? 'var(--acc)' : 'var(--ok)'}>
          <span className="h-math text-xl" role="timer">{fmtClock(left)}</span>
        </Ring>
        <div className="min-w-0 flex-1">
          <p className="h-label h-acc">{label} · {t('Round', 'राउंड')} {tm.rounds + 1}</p>
          <p className="truncate text-sm font-semibold">{task ? task.title : t('No task linked', 'कोई कार्य जुड़ा नहीं')}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[15, 25, 45, 60].map((m) => (
              <button key={m} className={`h-chip ${tm.focusMin === m ? 'on' : ''}`} style={{ minHeight: 30, padding: '0 10px' }} disabled={tm.running} aria-pressed={tm.focusMin === m} onClick={() => up((d) => { d.timer.focusMin = m; if (d.timer.phase === 'focus') d.timer.left = m * 60000; })}>
                {m}′
              </button>
            ))}
          </div>
        </div>
        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--hs2)]" onClick={() => setFull(true)} aria-label={t('Full screen focus', 'फ़ुल स्क्रीन फ़ोकस')}><Maximize2 size={17} /></button>
      </div>
      <div className="mt-3">{controls}</div>
    </div>
  );
}
