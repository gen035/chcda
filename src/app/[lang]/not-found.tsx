import type { Metadata } from 'next';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { NOT_FOUND_CLASS } from '@/lib/consent';
import { SITE_NAME } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFoundPage');

  return { title: `${t('title')} | ${SITE_NAME}`, robots: { index: false, follow: false } };
}

export default function NotFound() {
  const t = useTranslations('notFoundPage');
  const locale = useLocale();

  return (
    <div className={`section section--sky ${NOT_FOUND_CLASS}`}>
      <div className="container">
        <h1>{t('title')}</h1>
        <p>{t('body')}</p>
        <Link className="button" href={`/${locale}`}>{t('home')}</Link>
      </div>
    </div>
  );
}
