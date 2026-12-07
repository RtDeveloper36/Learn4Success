'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { BRAND } from '@/lib/brand';
import { Hero } from './Hero';
import { ExamMarquee } from './ExamMarquee';
import { FinalCta, WelcomeFooter } from './FinalCta';
import { DayStory, Faq, FindUs, InsideLibrary, Plans, ProofStrip, SampleBar, Stories, TryIt } from './LibrarySections';

const LOGIN_PATH = '/login';

/** Learn 4 Success welcome page — the first screen students see. */
export function WelcomePage() {
  const router = useRouter();
  const reduce = useReducedMotion() ?? false;
  const sealRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    router.prefetch(LOGIN_PATH);
  }, [router]);

  // Always-dark page: match the overscroll / browser chrome area.
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = BRAND.colors.ink;
    return () => {
      document.body.style.background = prev;
    };
  }, []);

  const goLogin = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push(LOGIN_PATH), reduce ? 150 : 320);
  }, [leaving, reduce, router]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="l4s-welcome min-h-[100dvh] overflow-x-clip bg-[#0A0A0A] font-ui text-white antialiased">
        <motion.main animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: reduce ? 0.15 : 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="flex flex-col gap-24 pb-4 sm:gap-32">
          <div>
            <SampleBar />
            <Hero sealRef={sealRef} leaving={leaving} onLogin={goLogin} />
          </div>
          <ProofStrip />
          <InsideLibrary />
          <DayStory />
          <Stories />
          <TryIt />
          <ExamMarquee />
          <Plans />
          <FindUs />
          <Faq />
          <div>
            <FinalCta onLogin={goLogin} />
            <WelcomeFooter />
          </div>
        </motion.main>
      </div>
    </MotionConfig>
  );
}
