'use client';
import type { ReactNode } from 'react';
import { GraduationCap, House, KeyRound } from 'lucide-react';
import { AppShell, type NavItem } from '@/components/app/AppShell';

const NAV: NavItem[] = [
  { href: '/me', en: 'Home', hi: 'होम', icon: House, main: true },
  { href: '/home', en: 'Study Hub', hi: 'स्टडी हब', icon: GraduationCap, main: true },
  { href: '/change-password', en: 'Change password', hi: 'पासवर्ड बदलें', icon: KeyRound },
];

export function StudentShell({ children }: { children: ReactNode }) {
  return (
    <AppShell root="/me" nav={NAV} title={{ en: 'Student', hi: 'विद्यार्थी' }}>
      {children}
    </AppShell>
  );
}
