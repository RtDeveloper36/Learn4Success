'use client';

/** Question and option content: text, or the picture printed in the exam (needed for exact symbols and for Hindi
 *  text that only exists as a picture). Pictures sit on white paper so they read well in the dark theme too. */
import { withBase } from '@/lib/base';
import type { Pic, Question } from '@/lib/hub/types';
import { Fx } from './Fx';

export function PicView({ pic, alt, max = 640 }: { pic: Pic; alt: string; max?: number }) {
  const [src, w, h] = pic;
  return (
    <span className="inline-block max-w-full rounded-lg bg-white p-1.5 align-middle">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(src)} alt={alt} width={w} height={h} loading="lazy" decoding="async" style={{ width: Math.min(max, w * 1.35), maxWidth: '100%', height: 'auto' }} />
    </span>
  );
}

/** The question itself, in the student's language. */
export function QStem({ q, hi, className = '' }: { q: Question; hi: boolean; className?: string }) {
  const pic = hi ? (q.imgHi ?? q.img) : q.img;
  if (pic) return <span className={`block ${className}`}><PicView pic={pic} alt={q.en} /></span>;
  return <span className={className}><Fx>{hi && q.hi ? q.hi : q.en}</Fx></span>;
}

/** One option, in the student's language. */
export function QOpt({ q, k, hi }: { q: Question; k: number; hi: boolean }) {
  const pics = hi ? (q.optImgHi ?? q.optImg) : q.optImg;
  const pic = pics?.[k];
  if (pic) return <PicView pic={pic} alt={q.opts[k]} max={260} />;
  return <Fx>{hi && q.optsHi ? q.optsHi[k] : q.opts[k]}</Fx>;
}

/** Plain text of an option (for share text, WhatsApp reports). */
export const optText = (q: Question, k: number, hi: boolean) => (hi && q.optsHi ? q.optsHi[k] : q.opts[k]) ?? '';
