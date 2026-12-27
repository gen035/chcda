import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import type { LegalLinks, Locale, Settings } from '@/lib/content';
import CookieSettingsButton from './CookieSettingsButton';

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
          <nav aria-label={t('footer.contactLabel')}>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            <a href={settings.facebookUrl}>{t('footer.facebook')}</a>
          </nav>
          <nav aria-label={t('footer.legalLabel')}>
            <Link href={`/${locale}/${legalLinks.privacy[locale].slug}`}>{t('footer.privacyPolicy')}</Link>
            <Link href={`/${locale}/${legalLinks.cookies[locale].slug}`}>{t('footer.cookiePolicy')}</Link>
            <CookieSettingsButton>{t('footer.cookieSettings')}</CookieSettingsButton>
          </nav>
        </div>
        <p className="site-footer__legal">
          {t('footer.signature', { name: settings.legalName, year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
