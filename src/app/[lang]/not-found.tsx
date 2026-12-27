import type { Metadata } from 'next';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { NOT_FOUND_CLASS } from '@/lib/consent';
import ThemedScene from '@/components/ThemedScene';
import { routing } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFoundPage');

  return { title: `${t('metaTitle')} | ${SITE_NAME}`, robots: { index: false, follow: false } };
}

export default function NotFound() {
  const t = useTranslations('notFoundPage');
  const locale = useLocale();
  const otherLocale = routing.locales.find((other) => other !== locale)!;

  return (
    <div className={NOT_FOUND_CLASS}>
      <div className="container not-found__content">
        <div className="not-found__text">
          <h1>{t('title')}</h1>
          <p className="lead">{t('body')}</p>
          {/* Written in the other language, for a visitor who landed in the wrong one. */}
          <p lang={otherLocale}>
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
      <ThemedScene name="not-found" className="not-found__scene" dayAlt={t('sceneAlt')} nightAlt={t('sceneAltNight')} />
    </div>
  );
}
