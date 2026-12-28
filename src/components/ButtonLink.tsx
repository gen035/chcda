import { useLocale, useTranslations } from 'next-intl';

import type { LinkButton } from '@/lib/content';

interface ButtonLinkProps {
  button: LinkButton;
  className: string;
  /** Replaces the text of the entry, where a sentence needs its own words. */
  children?: React.ReactNode;
}

/** A button or link from Contentful. When it opens in a new tab, it says so to screen readers. */
export default function ButtonLink({ button: { id, label, url, newTab }, className, children = label }: ButtonLinkProps) {
  const locale = useLocale();
  const t = useTranslations('common');

  return (
    <a
      className={className}
      // Sections are on the home page, and the link can be on any page.
      href={url.startsWith('#') ? `/${locale}${url}` : url}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener' : undefined}
      data-ccid={id}
    >
      {children}
      {newTab && <span className="visually-hidden"> {t('newTab')}</span>}
    </a>
  );
}
