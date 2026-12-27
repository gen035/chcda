import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { routing } from '@/i18n/routing';
import type { Locale } from './content';

/** The host that serves the site. The bare domain redirects to it. */
export const SITE_URL = 'https://www.lacitedesaines.ca';
export const SITE_NAME = 'La cité des ainés';
/** Staging shows preview content and must stay out of search engines. */
export const IS_STAGING = process.env.NEXT_NODE_ENV === 'development';

/** `hreflang` values of one page. Visitors of other languages get the default language. */
export function languageAlternates(paths: Record<Locale, string>) {
  return { 'fr-CA': paths.fr, 'en-CA': paths.en, 'x-default': paths[routing.defaultLocale] };
}

/**
 * The picture shown when a page is shared, one per language because it contains text. The address
 * is absolute since the 404 page for unknown addresses has no `metadataBase`.
 */
export async function shareImages(locale: Locale) {
  const t = await getTranslations({ locale, namespace: 'common' });

  return [{ url: `${SITE_URL}/images/og-${locale}.png`, type: 'image/png', width: 1200, height: 630, alt: t('shareImageAlt') }];
}

interface PageMetadata {
  locale: Locale;
  title: string;
  description: string;
  /** The address of this page in each language. */
  paths: Record<Locale, string>;
}

/** Relative addresses are resolved against `metadataBase`, set by the layout. */
export async function pageMetadata({ locale, title, description, paths }: PageMetadata): Promise<Metadata> {
  const images = await shareImages(locale);

  return {
    title,
    description,
    alternates: { canonical: paths[locale], languages: languageAlternates(paths) },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: `${locale}_CA`,
      alternateLocale: routing.locales.filter((other) => other !== locale).map((other) => `${other}_CA`),
      url: paths[locale],
      title,
      description,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
