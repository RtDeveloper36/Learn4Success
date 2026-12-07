import type { Metadata } from 'next';
import { withBase } from '@/lib/base';
import { HubShell } from '@/components/hub/HubShell';
import './hub.css';

export const metadata: Metadata = {
  title: 'Study Hub · Learn 4 Success Library',
  description: 'Formulas, visual quizzes, speed maths and a study to-do list for Learn 4 Success Library students.',
  manifest: withBase('/manifest.webmanifest'),
};

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return <HubShell>{children}</HubShell>;
}
