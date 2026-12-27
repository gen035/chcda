import { useTranslations } from 'next-intl';

import type { HomePage } from '@/lib/content';
import ThemedScene from '../ThemedScene';

interface HeroProps {
  entryId: string;
  hero: HomePage['hero'];
  applyUrl: string;
}

export default function Hero({ entryId, hero, applyUrl }: HeroProps) {
  const t = useTranslations();

  return (
    <section className="hero" data-ccid={entryId}>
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
      <ThemedScene name="hero" className="hero__scene" dayAlt={t('hero.imageAlt')} nightAlt={t('hero.imageAltNight')} />
    </section>
  );
}
