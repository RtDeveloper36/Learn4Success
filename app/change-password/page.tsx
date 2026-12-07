import type { Metadata } from 'next';
import { ChangePasswordForm } from '@/components/auth/ChangePasswordForm';

export const metadata: Metadata = { title: 'Set your password · Learn 4 Success Library' };

export default function ChangePasswordPage() {
  return <ChangePasswordForm />;
}
