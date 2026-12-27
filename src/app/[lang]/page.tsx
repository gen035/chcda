import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

import Contact from '@/components/home/Contact';
import Faq from '@/components/home/Faq';
import Figures from '@/components/home/Figures';
import Hero from '@/components/home/Hero';
import Homes from '@/components/home/Homes';
import Members from '@/components/home/Members';
import Petition from '@/components/home/Petition';

import { routing } from '@/i18n/routing';
import { getHomePage, getSettings } from '@/lib/content';
import { pageMetadata } from '@/lib/site';

interface PageProps {
  params: Promise<{ lang: string }>;
}

// Only the two languages exist: any other first segment is an unknown address.
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();

  const { seo } = await getHomePage(lang);

  return pageMetadata({
    locale: lang,
    title: seo.title,
    description: seo.description,
    paths: { fr: '/fr', en: '/en' },
  });
}

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();

  setRequestLocale(lang);
  const [{ id, hero, figures, homes, members, petition, faq, contact }, settings] = await Promise.all([
    getHomePage(lang),
    getSettings(lang),
  ]);

  return (
    <>
      <Hero entryId={id} hero={hero} applyUrl={settings.applyUrl} />
      <Figures entryId={id} figures={figures} />
      <Homes entryId={id} homes={homes} />
      <Members entryId={id} members={members} applyUrl={settings.applyUrl} />
      {petition && <Petition entryId={id} petition={petition} />}
      <Faq entryId={id} faq={faq} />
      <Contact entryId={id} contact={contact} settings={settings} />
    </>
  );
}
