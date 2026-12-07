import type { Metadata } from 'next';
import { StudentShell } from '@/components/student/StudentShell';

export const metadata: Metadata = { title: 'My library · Learn 4 Success Library', robots: { index: false } };

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell>{children}</StudentShell>;
}
