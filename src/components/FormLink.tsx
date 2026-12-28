import { useTranslations } from 'next-intl';

interface FormLinkProps {
  href: string;
  className: string;
  children: React.ReactNode;
}

/** A button to one of the Google Forms. It opens in a new tab, and says so to screen readers. */
export default function FormLink({ href, className, children }: FormLinkProps) {
  const t = useTranslations('common');

  return (
    <a className={className} href={href} target="_blank" rel="noopener">
      {children}
      <span className="visually-hidden"> {t('newTab')}</span>
    </a>
  );
}
