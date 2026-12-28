import type { Metadata } from 'next';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';

import { NOT_FOUND_CLASS } from '@/lib/consent';
import ThemedScene from '@/components/ThemedScene';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/lib/content';
import { shareImages, SITE_NAME } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations('notFoundPage'), getLocale()]);
  const title = `${t('metaTitle')} | ${SITE_NAME}`;
  const images = await shareImages(locale as Locale);

  return {
    title,
    robots: { index: false, follow: false },
    openGraph: { siteName: SITE_NAME, title, images },
    twitter: { card: 'summary_large_image', title, images },
  };
}

export default function NotFound() {
  const t = useTranslations('notFoundPage');
  const locale = useLocale();
  const otherLocale = routing.locales.find((other) => other !== locale)!;

  return (
    <div className={NOT_FOUND_CLASS}>
      <div className="container not-found__content">
        <div className="not-found__message">
          <h1 className="not-found__title">{t('title')}</h1>
          <p className="not-found__text not-found__text--lead">{t('body')}</p>
          {/* Written in the other language, for a visitor who landed in the wrong one. */}
          <p className="not-found__text" lang={otherLocale}>
            {t.rich('otherLanguage', {
              link: (chunks) => (
                <Link className="text-link" href={`/${otherLocale}`} hrefLang={otherLocale}>{chunks}</Link>
              ),
            })}
          </p>
        </div>
        <div className="actions">
          <Link className="button" href={`/${locale}`}>{t('home')}</Link>
          <a className="text-link" href={`/${locale}#contact`}>{t('contact')}</a>
        </div>
      </div>
      <ThemedScene name="not-found" dayAlt={t('sceneAlt')} nightAlt={t('sceneAltNight')} />
    </div>
  );
}
