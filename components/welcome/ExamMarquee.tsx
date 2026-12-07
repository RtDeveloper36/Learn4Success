'use client';
import Link from 'next/link';
import { MARQUEE_EXAMS } from '@/lib/brand';

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const chips = [...items, ...items];
  return (
    <div className="l4s-marquee">
      <div className={`l4s-marquee-track ${reverse ? 'l4s-reverse' : ''}`}>
        {chips.map((exam, i) => (
          <span key={`${exam}-${i}`} aria-hidden={i >= items.length ? true : undefined} className="l4s-chip">
            <span className="size-1.5 rounded-full bg-[#9AFF01] shadow-[0_0_8px_#9AFF01]" aria-hidden />
            {exam}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Two opposite-direction infinite rows of the exams our students prepare for. */
export function ExamMarquee() {
  const half = Math.ceil(MARQUEE_EXAMS.length / 2);
  return (
    <section aria-labelledby="exams-title" className="w-full">
      <h2 id="exams-title" className="mx-auto mb-7 max-w-[30ch] px-5 text-center text-[18px] leading-snug font-medium text-white/80 sm:text-[20px]">
        Preparing for any of these? <span className="text-white">Practise for it free in the Study Hub.</span>
      </h2>
      <div className="flex flex-col gap-3">
        <Row items={MARQUEE_EXAMS.slice(0, half)} />
        <Row items={MARQUEE_EXAMS.slice(half)} reverse />
      </div>
      <p className="mt-7 text-center">
        <Link href="/practice" className="l4s-ghost inline-flex">
          Start a free quiz
        </Link>
      </p>
    </section>
  );
}
