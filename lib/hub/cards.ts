/** One flashcard shape for formulas and for every fact set, so revision works across all subjects. */
import { FORMULA_BY_ID, chapterOf, type Formula } from '@/content/formulas';
import { joinParts } from './expr';
import { type Card, setCardById } from './setq';

export interface StudyCard extends Card {
  fig?: string;
}

export const formulaText = (f: Formula) => (f.parts ? `${f.lhs ? `${f.lhs} = ` : ''}${joinParts(f.parts)}` : (f.show ?? ''));

export function formulaCard(f: Formula): StudyCard {
  const ch = chapterOf(f.ch);
  const back = formulaText(f);
  return { id: f.id, label: [ch.en, ch.hi], front: [f.en, f.hi], back: [back || (f.note?.[0] ?? ''), back || (f.note?.[1] ?? '')], note: back && f.note ? undefined : undefined, fig: f.fig };
}

export function cardById(id: string): StudyCard | null {
  if (id.startsWith('s:')) return setCardById(id);
  const f = FORMULA_BY_ID[id];
  return f ? formulaCard(f) : null;
}
