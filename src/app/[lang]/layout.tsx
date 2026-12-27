import { Red_Hat_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { fetchData } from '@/api/fetchContentfulData';
import { GET_SETTINGS } from '@/api/queries/settings';
import { GET_FOOTER } from '@/api/queries/footer';
import { GET_HEADER } from '@/api/queries/header';

import { mappedFooterData } from '@/api/mapping/footer';
import { mappedHeaderData } from '@/api/mapping/header';
import { mappedSettingsData } from '@/api/mapping/settings';

import CookieBanner from '@/components/CookieBanner';
import CookieModal from '@/components/CookieModal';
import Footer from '@/components/footer';
import GoogleAnalyticsWrapper from '@/components/GoogleAnalyticsWrapper';
import Header from '@/components/header';

import { routing } from '@/i18n/routing';

import '../../../styles/index.scss';

const redHatDisplay = Red_Hat_Display({ subsets: ['latin'], style: ['normal', 'italic'] });

export function generateStaticParams() {
  return routing.locales.map((lang) => ({lang}));
}

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();

  setRequestLocale(lang);
  const messages = await getMessages();
  const preview = process.env.NEXT_NODE_ENV === 'development';
  const settingsVariables = {
    preview,
    id: "4EEq37r3UhjLkLhaY2cpta"
  };

  const footerVariables = {
    preview,
    id: "1ACHOxB5btutff7Hq34R25",
    locale: `${lang}-CA`
  };

  const headerVariables = {
    preview,
    id: "4EbJ1SccXAaI1AQstM6duj",
    locale: `${lang}-CA`
  }

  const settings = await fetchData(GET_SETTINGS, settingsVariables);
  const footer = await fetchData(GET_FOOTER, footerVariables);
  const header = await fetchData(GET_HEADER, headerVariables);

  return (
    <html lang={lang} className={redHatDisplay.className}>
      <head></head>
      <body>
        <GoogleAnalyticsWrapper />
        <NextIntlClientProvider messages={messages}>
          <Header data={mappedHeaderData(header)} locale={lang} />
            {children}
            <CookieBanner locale={lang} />
            <CookieModal />
          <Footer data={mappedFooterData(footer)} settings={mappedSettingsData(settings)} locale={lang} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
