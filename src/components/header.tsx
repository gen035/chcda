import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { routing } from '@/i18n/routing';
import type { LegalLinks, Locale } from '@/lib/content';
import ExternalLink from './ExternalLink';
import HeaderMenu from './HeaderMenu';
import LanguageLink from './LanguageLink';

interface HeaderProps {
  locale: Locale;
  legalLinks: LegalLinks;
  showPetition: boolean;
  applyUrl: string;
}

export default function Header({ locale, legalLinks, showPetition, applyUrl }: HeaderProps) {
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
          <Image className="logo__image only-light" src="/images/logo-blue.png" width={1000} height={171} alt={t('common.logoAlt')} loading="eager" unoptimized />
          <Image className="logo__image only-dark" src="/images/logo-white.png" width={1000} height={171} alt={t('common.logoAlt')} loading="eager" unoptimized />
        </Link>
        <HeaderMenu label={t('nav.label')} openText={t('nav.menu')} closeText={t('nav.close')}>
          <a className="main-nav__link" href={`/${locale}#homes`}>{t('nav.homes')}</a>
          <a className="main-nav__link" href={`/${locale}#members`}>{t('nav.membership')}</a>
          {showPetition && <a className="main-nav__link" href={`/${locale}#petition`}>{t('nav.petition')}</a>}
          <a className="main-nav__link" href={`/${locale}#contact`}>{t('nav.contact')}</a>
          {/* In the small-screen panel only. */}
          <ExternalLink className="button main-nav__apply" href={applyUrl}>{t('common.apply')}</ExternalLink>
          <LanguageLink className="main-nav__language" locale={otherLocale} paths={translatedPaths}>
            {t('nav.language')}
          </LanguageLink>
          {/* ThemeScript handles the click. */}
          <button className="theme-button main-nav__theme" type="button">
            <svg className="only-light" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M17 13.5 A8 8 0 1 1 9.5 3 A6.5 6.5 0 0 0 17 13.5 Z" fill="currentColor" />
            </svg>
            <svg className="only-dark" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="4" fill="currentColor" />
              <path d="M10 1V3.5M10 16.5V19M1 10H3.5M16.5 10H19M3.6 3.6L5.4 5.4M14.6 14.6L16.4 16.4M3.6 16.4L5.4 14.6M14.6 5.4L16.4 3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="only-light">{t('nav.darkMode')}</span>
            <span className="only-dark">{t('nav.lightMode')}</span>
          </button>
        </HeaderMenu>
      </div>
    </header>
  );
}
