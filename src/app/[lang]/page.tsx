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

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();

  const { seo } = await getHomePage(lang);

  return {
    title: seo.title,
    description: seo.description,
    openGraph: {
      type: 'website',
      url: `https://lacitedesaines.ca/${lang}`,
      title: seo.title,
      description: seo.description,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();

  setRequestLocale(lang);
  const [{ hero, figures, homes, members, petition, faq, contact }, settings] = await Promise.all([
    getHomePage(lang),
    getSettings(lang),
  ]);

  return (
    <>
      <Hero hero={hero} applyUrl={settings.applyUrl} />
      <Figures figures={figures} />
      <Homes homes={homes} />
      <Members members={members} applyUrl={settings.applyUrl} />
      {petition && <Petition petition={petition} />}
      <Faq faq={faq} />
      <Contact contact={contact} settings={settings} />
    </>
  );
}
