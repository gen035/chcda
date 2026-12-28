import { useTranslations } from 'next-intl';

interface ExternalLinkProps {
  href: string;
  className: string;
  children: React.ReactNode;
}

/** A link to another site. It opens in a new tab, and says so to screen readers. */
export default function ExternalLink({ href, className, children }: ExternalLinkProps) {
  const t = useTranslations('common');

  return (
    <a className={className} href={href} target="_blank" rel="noopener">
      {children}
      <span className="visually-hidden"> {t('newTab')}</span>
    </a>
  );
}
