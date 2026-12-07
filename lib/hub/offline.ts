'use client';
/** True once the service worker controls this page, so the Study Hub opens without internet. */
import { useSyncExternalStore } from 'react';

function subscribe(cb: () => void) {
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
  if (!sw) return () => {};
  sw.addEventListener('controllerchange', cb);
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    sw.removeEventListener('controllerchange', cb);
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
}
const ready = () => !!navigator.serviceWorker?.controller;
export const useOfflineReady = () => useSyncExternalStore(subscribe, ready, () => false);
export const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
