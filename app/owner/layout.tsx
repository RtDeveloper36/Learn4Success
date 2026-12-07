import type { Metadata } from 'next';
import { OwnerShell } from '@/components/owner/OwnerShell';

export const metadata: Metadata = { title: 'Owner · Learn 4 Success Library', robots: { index: false } };

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <OwnerShell>{children}</OwnerShell>;
}
