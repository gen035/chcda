import Image from 'next/image';
import { useTranslations } from 'next-intl';

import type { HomePage } from '@/lib/content';

interface HeroProps {
  hero: HomePage['hero'];
  applyUrl: string;
}

export default function Hero({ hero, applyUrl }: HeroProps) {
  const t = useTranslations();

  return (
    <section className="hero">
      <div className="container hero__content">
        <h1>{hero.heading}</h1>
        <div className="hero__intro">
          <p>{hero.intro}</p>
          <div className="actions">
            <a className="button" href={applyUrl}>{t('common.apply')}</a>
            <a className="text-link" href="#contact">{t('hero.askQuestion')}</a>
          </div>
        </div>
      </div>
      <Image
        className="hero__scene"
        src="/images/hero.svg"
        width={1440}
        height={560}
        alt={t('hero.imageAlt')}
        loading="eager"
        fetchPriority="high"
        unoptimized
      />
    </section>
  );
}
