import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import type { LegalLinks, Locale, Settings } from '@/lib/content';
import CookieSettingsButton from './CookieSettingsButton';
import ExternalLink from './ExternalLink';

interface FooterProps {
  locale: Locale;
  legalLinks: LegalLinks;
  settings: Settings;
}

export default function Footer({ locale, legalLinks, settings }: FooterProps) {
  const t = useTranslations();

  return (
    <footer className="site-footer" data-ccid={settings.id}>
      <div className="container">
        <div className="site-footer__columns">
          <Image className="site-footer__logo" src="/images/logo-white.png" width={1000} height={171} alt={t('common.logoAlt')} unoptimized />
          <nav className="site-footer__nav" aria-label={t('footer.contactLabel')}>
            <a className="site-footer__link" href={`mailto:${settings.email}`}>{settings.email}</a>
            <ExternalLink className="site-footer__link" href={settings.facebookUrl}>{t('footer.facebook')}</ExternalLink>
          </nav>
          <nav className="site-footer__nav" aria-label={t('footer.legalLabel')}>
            <Link className="site-footer__link" href={`/${locale}/${legalLinks.privacy[locale].slug}`}>
              {t('footer.privacyPolicy')}
            </Link>
            <Link className="site-footer__link" href={`/${locale}/${legalLinks.cookies[locale].slug}`}>
              {t('footer.cookiePolicy')}
            </Link>
            <CookieSettingsButton className="site-footer__link site-footer__settings">
              {t('footer.cookieSettings')}
            </CookieSettingsButton>
          </nav>
        </div>
        <p className="site-footer__legal">
          {t('footer.signature', { name: settings.legalName, year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
