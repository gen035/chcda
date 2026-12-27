import type { MetadataRoute } from 'next';

import { routing } from '@/i18n/routing';
import { getLegalLinks, type Locale } from '@/lib/content';
import { languageAlternates, SITE_URL } from '@/lib/site';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { privacy, cookies } = await getLegalLinks();
  const pages: Record<Locale, string>[] = [
    { fr: `${SITE_URL}/fr`, en: `${SITE_URL}/en` },
    ...[privacy, cookies].map((link) => ({
      fr: `${SITE_URL}/fr/${link.fr.slug}`,
      en: `${SITE_URL}/en/${link.en.slug}`,
    })),
  ];

  return pages.flatMap((paths) =>
    routing.locales.map((locale) => ({
      url: paths[locale],
      alternates: { languages: languageAlternates(paths) },
    })),
  );
}
