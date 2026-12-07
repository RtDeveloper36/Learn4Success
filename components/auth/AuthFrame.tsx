'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BRAND } from '@/lib/brand';
import { useL } from '@/lib/client/i18n';
import { ThemeToggle, ToastHost, useAppTheme } from '@/components/app/ui';

/** Centered card with the L4S seal, for the login and password screens. */
export function AuthFrame({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  const t = useL();
  useAppTheme();
  return (
    <div className="hub l4s-app" data-no-i18n>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-5 pt-16 pb-10">
        <div className="absolute top-3 left-3">
          <ThemeToggle />
        </div>
        <Link href="/" className="mx-auto mb-6 block" aria-label={t('Back to the welcome page', 'स्वागत पेज पर वापस')}>
          {/* eslint-disable-next-line @next/next/no-img-element -- exact brand asset */}
          <img src={BRAND.seal} alt={`${BRAND.name} seal`} width={96} height={96} className="h-24 w-24 rounded-full shadow-[0_0_60px_rgba(154,255,1,0.18)]" />
        </Link>
        <div className="h-card h-rise">
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          {sub ? <p className="h-sub mt-1">{sub}</p> : null}
          <div className="mt-5">{children}</div>
        </div>
        <p className="h-sub mt-6 text-center text-xs">
          {BRAND.name} · {BRAND.tagline}
        </p>
      </div>
      <ToastHost undoLabel={t('Undo', 'वापस')} />
    </div>
  );
}
