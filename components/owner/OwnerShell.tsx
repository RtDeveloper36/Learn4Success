'use client';
import type { ReactNode } from 'react';
import { LayoutDashboard, Settings } from 'lucide-react';
import { AppShell, type NavItem } from '@/components/app/AppShell';

const NAV: NavItem[] = [
  { href: '/owner', en: 'Dashboard', hi: 'डैशबोर्ड', icon: LayoutDashboard, main: true },
  { href: '/owner/settings', en: 'Settings', hi: 'सेटिंग्स', icon: Settings, main: true },
];

export function OwnerShell({ children }: { children: ReactNode }) {
  return (
    <AppShell root="/owner" nav={NAV} title={{ en: 'Owner', hi: 'मालिक' }}>
      {children}
    </AppShell>
  );
}
