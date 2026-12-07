'use client';
import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { useL } from '@/lib/client/i18n';
import { PageTitle } from '@/components/app/ui';

/** Student home. Seat, fees and attendance cards are added in the student-app phase. */
export function StudentHome() {
  const t = useL();
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <PageTitle title={t('Welcome back 🙏', 'फिर से स्वागत है 🙏')} sub={t('Every hour at your desk counts. Keep going.', 'डेस्क पर बिताया हर घंटा मायने रखता है। लगे रहिए।')} />
      <Link href="/home" className="h-card h-rise flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--acc-soft)] text-[var(--acc)]">
          <GraduationCap size={24} aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-extrabold">{t('Continue in Study Hub', 'स्टडी हब में आगे बढ़ें')}</span>
          <span className="h-sub block text-sm">{t('Formulas, quizzes, speed maths and your to-do list', 'सूत्र, क्विज़, स्पीड मैथ्स और आपकी टू-डू सूची')}</span>
        </span>
        <ArrowRight size={18} aria-hidden />
      </Link>
    </div>
  );
}
