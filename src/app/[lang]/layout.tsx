import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';

import CookieBanner from '@/components/CookieBanner';
import CookieModal from '@/components/CookieModal';
import Footer from '@/components/footer';
import GoogleAnalyticsWrapper from '@/components/GoogleAnalyticsWrapper';
import Header from '@/components/header';
import ThemeScript from '@/components/ThemeScript';

import { routing } from '@/i18n/routing';
import { getHomePage, getLegalLinks, getSettings } from '@/lib/content';
import { IS_STAGING, SITE_URL } from '@/lib/site';

import '../../../styles/main.scss';

const redHatDisplay = localFont({
  src: '../../fonts/red-hat-display-latin-wght-normal.woff2',
  weight: '300 900',
  display: 'swap',
  variable: '--font-display',
});

const redHatText = localFont({
  src: '../../fonts/red-hat-text-latin-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  variable: '--font-text',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  robots: { index: !IS_STAGING, follow: !IS_STAGING },
};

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
  const [messages, t, homePage, legalLinks, settings] = await Promise.all([
    getMessages(),
    getTranslations('common'),
    getHomePage(lang),
    getLegalLinks(),
    getSettings(lang),
  ]);

  const cookiePolicyHref = `/${lang}/${legalLinks.cookies[lang].slug}`;

  return (
    // The theme script adds `data-theme` before React hydrates.
    <html
      lang={lang}
      className={`${redHatDisplay.variable} ${redHatText.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <GoogleAnalyticsWrapper />
        {/* Only the namespaces that client components read. */}
        <NextIntlClientProvider
          messages={{ consent: messages.consent, contactForm: messages.contactForm, scene: messages.scene }}
        >
          <a className="skip-link" href="#main">{t('skipToContent')}</a>
          {/* First in the page for keyboard and screen reader users; the stylesheet fixes it to the bottom. */}
          <CookieBanner policyHref={cookiePolicyHref} />
          <Header
            locale={lang}
            legalLinks={legalLinks}
            showPetition={homePage.petition !== null}
            applyUrl={settings.applyUrl}
          />
          <main className="main-content" id="main" tabIndex={-1}>{children}</main>
          <Footer locale={lang} legalLinks={legalLinks} settings={settings} />
          <CookieModal policyHref={cookiePolicyHref} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
