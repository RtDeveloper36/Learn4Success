'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { LogOut, Menu, type LucideIcon } from 'lucide-react';
import { BRAND } from '@/lib/brand';
import { api, useApi } from '@/lib/client/api';
import { useL } from '@/lib/client/i18n';
import { LangSwitch, Modal, ThemeToggle, ToastHost, useAppTheme } from './ui';

export interface NavItem {
  href: string;
  en: string;
  hi: string;
  icon: LucideIcon;
  /** shown in the phone's bottom bar (the rest go under "More") */
  main?: boolean;
  badge?: number;
}

const isActive = (path: string, href: string, root: string) => (href === root ? path === root : path === href || path.startsWith(`${href}/`));

async function logout() {
  await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after a session change clears cached private data
  location.href = '/login';
}

/** Owner and student frame: side bar on tablet/laptop, bottom bar + "More" sheet on phones. */
export function AppShell({ root, nav, title, children }: { root: string; nav: NavItem[]; title: { en: string; hi: string }; children: ReactNode }) {
  const t = useL();
  const path = usePathname() ?? root;
  const [more, setMore] = useState(false);
  useAppTheme(); // applies the saved light/dark choice
  const lib = useApi<{ name: string }>('/api/public/library', 300_000);
  const libraryName = lib.data?.name || BRAND.name;
  const main = nav.filter((n) => n.main);
  const rest = nav.filter((n) => !n.main);

  const NavLink = ({ n, compact }: { n: NavItem; compact?: boolean }) => {
    const on = isActive(path, n.href, root);
    return (
      <Link
        href={n.href}
        aria-current={on ? 'page' : undefined}
        onClick={() => setMore(false)}
        className={
          compact
            ? `relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-bold ${on ? 'text-[var(--acc)]' : 'text-[var(--ht2)]'}`
            : `relative flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-bold ${on ? 'bg-[var(--acc-soft)] text-[var(--acc)]' : 'text-[var(--ht2)] hover:bg-[var(--hs2)] hover:text-[var(--ht)]'}`
        }
      >
        <n.icon size={compact ? 22 : 19} aria-hidden />
        <span>{t(n.en, n.hi)}</span>
        {n.badge ? (
          <span className={`${compact ? 'absolute top-1.5 left-1/2 ml-2' : 'ml-auto'} grid min-w-5 place-items-center rounded-full bg-[var(--bad)] px-1.5 text-[0.65rem] font-extrabold text-white`} aria-label={t(`${n.badge} new`, `${n.badge} नए`)}>
            {n.badge}
          </span>
        ) : null}
      </Link>
    );
  };

  return (
    <div className="hub l4s-app" data-no-i18n>
      <div className="mx-auto flex min-h-[100dvh] max-w-[1400px]">
        {/* side bar: tablet and laptop */}
        <aside className="sticky top-0 hidden h-[100dvh] w-64 shrink-0 flex-col gap-1 border-r border-[var(--hl)] p-4 md:flex">
          <Link href={root} className="mb-4 flex items-center gap-3 px-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- exact brand asset */}
            <img src={BRAND.seal} alt="" width={40} height={40} className="h-10 w-10 rounded-full" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold">{libraryName}</span>
              <span className="h-sub block text-xs">{t(title.en, title.hi)}</span>
            </span>
          </Link>
          <nav className="flex flex-col gap-1" aria-label={t('Main', 'मुख्य')}>
            {nav.map((n) => (
              <NavLink key={n.href} n={n} />
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-3 pt-4">
            <div className="flex items-center justify-between gap-2">
              <LangSwitch />
              <ThemeToggle />
            </div>
            <button type="button" className="h-btn ghost" onClick={logout}>
              <LogOut size={17} /> {t('Log out', 'लॉग आउट')}
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* top bar: phones */}
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[var(--hl)] bg-[var(--hb)]/90 px-4 py-2.5 backdrop-blur md:hidden" style={{ paddingTop: 'max(10px, env(safe-area-inset-top))' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- exact brand asset */}
            <img src={BRAND.seal} alt="" width={34} height={34} className="h-[34px] w-[34px] rounded-full" />
            <span className="min-w-0 flex-1 truncate text-sm font-extrabold">{libraryName}</span>
            <LangSwitch />
          </header>

          <main className="w-full flex-1 px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-10">{children}</main>
        </div>
      </div>

      {/* bottom bar: phones */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[var(--hl)] bg-[var(--hs)]/95 backdrop-blur md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label={t('Main', 'मुख्य')}>
        {main.map((n) => (
          <NavLink key={n.href} n={n} compact />
        ))}
        <button type="button" onClick={() => setMore(true)} className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-bold text-[var(--ht2)]" aria-haspopup="dialog">
          <Menu size={22} aria-hidden />
          <span>{t('More', 'और')}</span>
        </button>
      </nav>

      <Modal open={more} onClose={() => setMore(false)} title={t('More', 'और')}>
        <div className="flex flex-col gap-1">
          {rest.map((n) => (
            <NavLink key={n.href} n={n} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--hl)] pt-4">
          <LangSwitch />
          <ThemeToggle />
        </div>
        <button type="button" className="h-btn ghost mt-4 w-full" onClick={logout}>
          <LogOut size={17} /> {t('Log out', 'लॉग आउट')}
        </button>
      </Modal>

      <ToastHost undoLabel={t('Undo', 'वापस')} />
    </div>
  );
}
