'use client';

import { GoogleAnalytics } from '@next/third-parties/google';
import { useSyncExternalStore } from 'react';

import { GA_ID, readConsent, subscribeConsent } from '@/lib/consent';

export default function GoogleAnalyticsWrapper() {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);

  if (process.env.NODE_ENV !== 'production' || !GA_ID || !consent?.analytics) return null;

  return <GoogleAnalytics gaId={GA_ID} />;
}
