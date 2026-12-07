'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, ChevronDown, CircleCheck, Dumbbell, GraduationCap } from 'lucide-react';
import { LETTERS, type Formula } from '@/content/formulas';
import { evalExpr, fmtNum, joinParts } from '@/lib/hub/expr';
import { formulaText } from '@/lib/hub/cards';
import { useIntent } from '@/lib/hub/intent';
import { useP, useT, useUp } from '@/lib/hub/store';
import { Figure, hasFigure } from './Figure';
import { Fx } from './Fx';

export { formulaText };

function legendOf(f: Formula, hi: boolean): string {
  if (f.leg) return f.leg[hi ? 1 : 0];
  if (!f.parts || f.idn) return '';
  const names = [...new Set(joinParts(f.parts).match(/[A-Za-zθ]\d?/g) ?? [])].filter((n) => LETTERS[n]);
  return names.map((n) => `${n} = ${LETTERS[n][hi ? 1 : 0]}`).join(', ');
}

function exampleOf(f: Formula): string {
  const set = f.sets?.[0];
  if (!f.parts || !set) return '';
  const e = joinParts(f.parts);
  const v = evalExpr(e, { ...set, π: 22 / 7 });
  const given = Object.entries(set)
    .map(([k, x]) => `${k} = ${fmtNum(x)}`)
    .join(', ');
  return `${given}${e.includes('π') ? ', π = 22/7' : ''}  →  ${f.lhs} = ${fmtNum(v)}`;
}

export function FormulaCard({ f, defaultOpen = false }: { f: Formula; defaultOpen?: boolean }) {
  const p = useP();
  const up = useUp();
  const t = useT();
  const router = useRouter();
  const hi = p.settings.lang === 'hi';
  const st = p.f[f.id] ?? {};
  const [open, setOpen] = useState(defaultOpen);
  const legend = legendOf(f, hi);
  const example = exampleOf(f);
  const hasMore = !!(legend || example || f.mistake || f.trick);
  const setSt = (v: 'know' | 'learn') =>
    up((d) => {
      d.f[f.id] = { ...d.f[f.id], st: d.f[f.id]?.st === v ? undefined : v };
    });

  return (
    <article className="h-card">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[0.95rem] font-bold leading-snug">{t(f.en, f.hi)}</h3>
          {(f.parts || f.show) && (
            <p className="mt-2 overflow-x-auto text-lg leading-relaxed text-[var(--acc)] sm:text-xl">
              <Fx>{formulaText(f)}</Fx>
            </p>
          )}
          {f.note && <p className="mt-2 text-sm leading-relaxed text-[var(--ht2)]">{f.note[hi ? 1 : 0]}</p>}
        </div>
        {hasFigure(f.fig) && <Figure id={f.fig!} size={104} />}
      </div>

      {hasMore && (
        <div className={`h-detail mt-3 grid gap-2 text-sm ${open ? '' : 'hidden'}`}>
          {legend && <p className="h-card-2"><span className="h-label mr-2">{t('Where', 'जहाँ')}</span>{legend}</p>}
          {example && <p className="h-card-2"><span className="h-label mr-2">{t('Example', 'उदाहरण')}</span><Fx>{example}</Fx></p>}
          {f.trick && <p className="h-card-2" style={{ background: 'var(--ok-soft)' }}><span className="h-label mr-2" style={{ color: 'var(--ok)' }}>{t('Trick', 'ट्रिक')}</span>{f.trick[hi ? 1 : 0]}</p>}
          {f.mistake && <p className="h-card-2" style={{ background: 'var(--bad-soft)' }}><span className="h-label mr-2" style={{ color: 'var(--bad)' }}>{t('Common mistake', 'आम गलती')}</span>{f.mistake[hi ? 1 : 0]}</p>}
        </div>
      )}

      <div className="h-no-print mt-3 flex flex-wrap items-center gap-2">
        <button className={`h-chip ${st.st === 'know' ? 'on' : ''}`} onClick={() => setSt('know')} aria-pressed={st.st === 'know'}>
          <CircleCheck size={15} /> {t('I know this', 'मुझे आता है')}
        </button>
        <button className={`h-chip ${st.st === 'learn' ? 'on' : ''}`} onClick={() => setSt('learn')} aria-pressed={st.st === 'learn'}>
          <GraduationCap size={15} /> {t('Still learning', 'सीख रहा हूँ')}
        </button>
        {f.parts && (
          <button
            className="h-chip"
            onClick={() => {
              useIntent.setState({ chapter: f.ch });
              router.push('/practice/');
            }}
          >
            <Dumbbell size={15} /> {t('Practice', 'अभ्यास')}
          </button>
        )}
        <span className="flex-1" />
        {hasMore && (
          <button className="grid h-11 w-11 place-items-center rounded-full bg-[var(--hs2)]" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t('Example and tips', 'उदाहरण और सुझाव')}>
            <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
        <button
          className="grid h-11 w-11 place-items-center rounded-full bg-[var(--hs2)]"
          onClick={() =>
            up((d) => {
              d.f[f.id] = { ...d.f[f.id], bm: !d.f[f.id]?.bm };
            })
          }
          aria-pressed={!!st.bm}
          aria-label={t('Bookmark', 'बुकमार्क')}
        >
          <Bookmark size={18} fill={st.bm ? 'var(--acc)' : 'none'} className={st.bm ? 'h-acc' : ''} />
        </button>
      </div>
    </article>
  );
}
