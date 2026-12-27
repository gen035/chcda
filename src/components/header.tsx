import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { routing } from '@/i18n/routing';
import type { LegalLinks, Locale } from '@/lib/content';
import LanguageLink from './LanguageLink';

interface HeaderProps {
  locale: Locale;
  legalLinks: LegalLinks;
  showPetition: boolean;
}

export default function Header({ locale, legalLinks, showPetition }: HeaderProps) {
  const t = useTranslations();
  const otherLocale = routing.locales.find((other) => other !== locale)!;
  const translatedPaths = Object.fromEntries(
    Object.values(legalLinks).map((link) => [
      `/${locale}/${link[locale].slug}`,
      `/${otherLocale}/${link[otherLocale].slug}`,
    ]),
  );

  // Plain anchors: on the home page the browser moves to the section itself, focus order included.
  return (
    <header className="site-header">
      <div className="container site-header__row">
        <Link className="logo" href={`/${locale}`}>
          <Image src="/images/logo-blue.png" width={1000} height={171} alt={t('common.logoAlt')} loading="eager" unoptimized />
        </Link>
        <nav className="main-nav" aria-label={t('nav.label')}>
          <a href={`/${locale}#homes`}>{t('nav.homes')}</a>
          <a href={`/${locale}#members`}>{t('nav.membership')}</a>
          {showPetition && <a href={`/${locale}#petition`}>{t('nav.petition')}</a>}
          <a href={`/${locale}#contact`}>{t('nav.contact')}</a>
          <LanguageLink className="main-nav__lang" locale={otherLocale} paths={translatedPaths}>
            {t('nav.language')}
          </LanguageLink>
        </nav>
      </div>
    </header>
  );
}
