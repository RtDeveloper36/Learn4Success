'use client';

import { useMemo, useState } from 'react';
import { CloudRain, Grid3x3, Keyboard, Rocket, Sparkles } from 'lucide-react';
import { SETS, factsOf, masteryOf, tipFor, type Fact, type SetId } from '@/lib/hub/facts';
import { fmtNum } from '@/lib/hub/expr';
import { useP, useT } from '@/lib/hub/store';
import { SpeedDrill, type DrillMode } from '@/components/hub/SpeedDrill';
import { Modal, PageTitle } from '@/components/hub/ui';

const COLORS = ['var(--hs2)', 'var(--bad-soft)', 'var(--warn-soft)', 'var(--ok-soft)'];
const INK = ['var(--ht2)', 'var(--bad)', 'var(--warn)', 'var(--ok)'];
const RANGES: Record<SetId, [number, number][]> = {
  sq: [[1, 50], [1, 20], [21, 35], [36, 50]],
  cb: [[1, 20], [1, 10], [11, 20]],
  tb: [[2, 30], [2, 10], [11, 20], [21, 30]],
  rt: [[1, 999]],
  pc: [[1, 999]],
};

export default function SpeedPage() {
  const p = useP();
  const t = useT();
  const hi = p.settings.lang === 'hi';
  const [set, setSet] = useState<SetId>('sq');
  const [range, setRange] = useState(0);
  const [drill, setDrill] = useState<null | { mode: DrillMode; pool: Fact[]; key: string }>(null);
  const [tip, setTip] = useState<Fact | null>(null);
  const [table, setTable] = useState(12);

  const [lo, hiN] = RANGES[set][Math.min(range, RANGES[set].length - 1)];
  const pool = useMemo(() => factsOf(set, lo, hiN), [set, lo, hiN]);
  const mixed = useMemo(() => [...factsOf('sq', 11), ...factsOf('cb', 2), ...factsOf('tb', 11), ...factsOf('pc')], []);

  if (drill) return <SpeedDrill pool={drill.pool} mode={drill.mode} bestKey={drill.key} onExit={() => setDrill(null)} />;

  const mastered = pool.filter((f) => masteryOf(p.facts[f.key]) === 3).length;
  const start = (mode: DrillMode) => setDrill({ mode, pool, key: `${mode}:${set}` });
  const tbl = Math.min(Math.max(table, lo), hiN);
  const gridFacts = set === 'tb' ? pool.filter((f) => f.key.startsWith(`tb:${tbl}x`)) : pool;

  return (
    <div>
      <PageTitle title={t('Speed maths', 'स्पीड मैथ्स')} sub={t('Squares to 50, cubes to 20, tables to 30. Weak facts come back more often.', '50 तक वर्ग, 20 तक घन, 30 तक पहाड़े। कमज़ोर तथ्य बार-बार आते हैं।')} />

      <button className="h-card mb-4 flex w-full items-center gap-3 text-left" style={{ borderColor: 'var(--acc)' }} onClick={() => setDrill({ mode: 'sprint', pool: mixed, key: 'sprint:mix' })}>
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--acc)] text-[var(--acc-ink)]"><Sparkles size={22} /></div>
        <span className="flex-1"><span className="block font-extrabold">{t('Daily mixed drill', 'रोज़ की मिश्रित ड्रिल')}</span><span className="h-sub text-xs">{t('60 seconds of squares, cubes, tables and percentages', '60 सेकंड: वर्ग, घन, पहाड़े और प्रतिशत')}</span></span>
        <span className="h-chip on">{t('Best', 'सर्वश्रेष्ठ')} {p.best['sprint:mix'] ?? 0}</span>
      </button>

      <div className="h-scroll mb-3 flex gap-2">
        {SETS.map((s) => (
          <button key={s.id} className={`h-chip ${set === s.id ? 'on' : ''}`} onClick={() => { setSet(s.id); setRange(0); }} aria-pressed={set === s.id}>{hi ? s.hi : s.en}</button>
        ))}
      </div>
      {RANGES[set].length > 1 && (
        <div className="h-scroll mb-3 flex gap-2">
          {RANGES[set].map(([a, b], i) => <button key={i} className={`h-chip ${range === i ? 'on' : ''}`} onClick={() => setRange(i)} aria-pressed={range === i}>{a}–{b}</button>)}
        </div>
      )}

      <div className="mb-4 grid grid-cols-3 gap-2">
        <button className="h-card flex flex-col items-center gap-1.5 p-3 text-center" onClick={() => start('flash')} data-drill="flash"><Keyboard size={22} className="h-acc" /><span className="text-sm font-bold">{t('Flash drill', 'फ़्लैश ड्रिल')}</span><span className="h-sub text-[0.7rem]">{t('20 questions', '20 प्रश्न')}</span></button>
        <button className="h-card flex flex-col items-center gap-1.5 p-3 text-center" onClick={() => start('sprint')} data-drill="sprint"><Rocket size={22} className="h-acc" /><span className="text-sm font-bold">{t('60s sprint', '60 सेकंड स्प्रिंट')}</span><span className="h-sub text-[0.7rem]">{t('Best', 'सर्वश्रेष्ठ')} {p.best[`sprint:${set}`] ?? 0}</span></button>
        <button className="h-card flex flex-col items-center gap-1.5 p-3 text-center" onClick={() => start('fall')} data-drill="fall"><CloudRain size={22} className="h-acc" /><span className="text-sm font-bold">{t('Falling answers', 'गिरते उत्तर')}</span><span className="h-sub text-[0.7rem]">{t('3 lives', '3 जीवन')}</span></button>
      </div>

      <div className="h-card">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-extrabold"><Grid3x3 size={18} className="h-acc" /> {t('Learn and track', 'सीखें और देखें')}</p>
          <span className="h-sub text-xs">{mastered}/{pool.length} {t('mastered', 'पक्के')}</span>
        </div>
        {set === 'tb' && (
          <div className="h-scroll mb-3 flex gap-1.5">
            {Array.from({ length: hiN - lo + 1 }, (_, i) => lo + i).map((n) => (
              <button key={n} className={`h-chip ${tbl === n ? 'on' : ''}`} style={{ minHeight: 34, padding: '0 11px' }} onClick={() => setTable(n)} aria-pressed={tbl === n}>{n}</button>
            ))}
          </div>
        )}
        <div className={`grid gap-1.5 ${set === 'tb' ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8'}`}>
          {gridFacts.map((f) => {
            const m = masteryOf(p.facts[f.key]);
            return (
              <button key={f.key} className="rounded-xl px-1 py-2 text-center" style={{ background: COLORS[m] }} onClick={() => setTip(f)}>
                <span className="h-math block text-[0.72rem]" style={{ color: INK[m] }}>{f.q.replace(' = ? %', '')}</span>
                <span className="h-math block text-sm font-bold">{fmtNum(f.a)}{f.set === 'pc' ? '%' : ''}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--ht2)]">
          {[t('New', 'नया'), t('Weak', 'कमज़ोर'), t('Slow', 'धीमा'), t('Mastered', 'पक्का')].map((l, i) => (
            <span key={i} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded" style={{ background: COLORS[i], border: `1px solid ${INK[i]}` }} /> {l}</span>
          ))}
        </div>
      </div>

      <Modal open={!!tip} onClose={() => setTip(null)} title={tip ? `${tip.q.replace(' = ? %', '')} = ${fmtNum(tip.a)}${tip.set === 'pc' ? '%' : ''}` : ''}>
        {tip && (
          <div className="grid gap-3 text-sm">
            {tipFor(tip, hi) && <p className="h-card-2" style={{ background: 'var(--ok-soft)' }}>{tipFor(tip, hi)}</p>}
            <p className="h-sub">
              {p.facts[tip.key]
                ? t(`Right ${p.facts[tip.key].c} times, wrong ${p.facts[tip.key].w} times.`, `${p.facts[tip.key].c} बार सही, ${p.facts[tip.key].w} बार गलत।`)
                : t('Not practised yet.', 'अभी अभ्यास नहीं किया।')}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
