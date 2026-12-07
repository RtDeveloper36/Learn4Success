import { Suspense } from 'react';
import { OwnerSettings } from '@/components/owner/settings/OwnerSettings';

export default function OwnerSettingsPage() {
  return (
    <Suspense>
      <OwnerSettings />
    </Suspense>
  );
}
