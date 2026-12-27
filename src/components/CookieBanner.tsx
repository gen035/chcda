'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useSyncExternalStore } from 'react';

import { type Choice, readConsent, saveConsent, subscribeConsent, syncLocaleCookie } from '@/lib/consent';
import { focusMain } from './CookieModal';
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

  const pathname = usePathname();

  // The proxy sets the language cookie when a home page loads. This covers the other pages and
  // client-side navigation. `pathname` covers leaving a 404 page without changing language.
  useEffect(() => syncLocaleCookie(locale), [locale, pathname]);

  if (!consent || consent.decided) return null;

  const choose = (choice: Choice) => {
    saveConsent(choice, locale);
    focusMain();
  };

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
            onClick={() => choose({ analytics: false, personalization: false })}
          >
            {t('essentialsOnly')}
          </button>
          <button
            className="button button--compact"
            type="button"
            onClick={() => choose({ analytics: true, personalization: true })}
          >
            {t('acceptAll')}
          </button>
        </div>
      </div>
    </section>
  );
}
