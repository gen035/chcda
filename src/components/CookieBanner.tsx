'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useSyncExternalStore } from 'react';

import { readConsent, saveConsent, subscribeConsent, syncLocaleCookie } from '@/lib/consent';
import CookieSettingsButton from './CookieSettingsButton';

/** Tells the stylesheet how much of the page the fixed banner covers. */
function reserveSpace(banner: HTMLElement) {
  const { style } = document.documentElement;
  const observer = new ResizeObserver(() => style.setProperty('--banner-height', `${banner.offsetHeight}px`));
  observer.observe(banner);
  return () => {
    observer.disconnect();
    style.removeProperty('--banner-height');
  };
}

export default function CookieBanner({ policyHref }: { policyHref: string }) {
  const t = useTranslations('consent');
  const locale = useLocale();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);

  // The proxy sets the language cookie on page loads, but not on client-side language changes.
  useEffect(() => syncLocaleCookie(locale), [locale]);

  if (!consent || consent.decided) return null;

  return (
    <section className="cookie-banner" aria-label={t('bannerLabel')} ref={reserveSpace}>
      <div className="container cookie-banner__row">
        <div className="cookie-banner__text">
          <Image src="/images/cookie.svg" width={72} height={72} alt="" unoptimized />
          <div>
            <h2>{t('title')}</h2>
            <p>
              {t('text')} <Link className="text-link" href={policyHref}>{t('policyLink')}</Link>
            </p>
          </div>
        </div>
        <div className="cookie-banner__actions">
          <CookieSettingsButton className="link-button">{t('settings')}</CookieSettingsButton>
          <button
            className="button button--compact"
            type="button"
            onClick={() => saveConsent({ analytics: false, personalization: false }, locale)}
          >
            {t('essentialsOnly')}
          </button>
          <button
            className="button button--compact"
            type="button"
            onClick={() => saveConsent({ analytics: true, personalization: true }, locale)}
          >
            {t('acceptAll')}
          </button>
        </div>
      </div>
    </section>
  );
}
