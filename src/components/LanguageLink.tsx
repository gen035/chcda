'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { Locale } from '@/lib/content';

interface LanguageLinkProps {
  /** The language the link leads to. */
  locale: Locale;
  /** Pages whose address differs beyond the language prefix: current path to path in `locale`. */
  paths: Record<string, string>;
  className: string;
  children: React.ReactNode;
}

/** Opens the current page in the other language, or that language's home page. */
export default function LanguageLink({ locale, paths, className, children }: LanguageLinkProps) {
  const pathname = usePathname();

  return (
    <Link href={paths[pathname] ?? `/${locale}`} className={className} lang={locale} hrefLang={locale}>
      {children}
    </Link>
  );
}
