/** Display name of a topic id used in results (formula chapter, subject, word-problem topic or reasoning). */
import { CHAPTERS } from '@/content/formulas';
import { SUBJECTS } from './exams';
import { WORD_TOPICS } from './wordq';
import { packSectionName } from './tests';

export function topicName(id: string, hi: boolean): string {
  const pk = packSectionName(id, hi);
  if (pk) return pk;
  const c = CHAPTERS.find((x) => x.id === id);
  if (c) return hi ? c.hi : c.en;
  const s = SUBJECTS.find((x) => x.id === id);
  if (s) return hi ? s.hi : s.en;
  if (id.startsWith('w:')) {
    const w = WORD_TOPICS.find((x) => `w:${x.id}` === id);
    if (w) return hi ? w.hi : w.en;
  }
  return hi ? 'स्पीड मैथ्स' : 'Speed maths';
}
