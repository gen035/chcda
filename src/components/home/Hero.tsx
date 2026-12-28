import { useTranslations } from 'next-intl';

import type { HomePage } from '@/lib/content';
import ExternalLink from '../ExternalLink';
import ThemedScene from '../ThemedScene';

interface HeroProps {
  hero: HomePage['hero'];
  applyUrl: string;
}

export default function Hero({ hero, applyUrl }: HeroProps) {
  const t = useTranslations();

  return (
    <section className="hero" data-ccid={hero.id}>
      <div className="container hero__content">
        <h1 className="hero__title">{hero.heading}</h1>
        <div className="hero__intro">
          <p className="hero__text">{hero.intro}</p>
          <div className="actions">
            <ExternalLink className="button" href={applyUrl}>{t('common.apply')}</ExternalLink>
            <a className="text-link hero__question" href="#contact">{t('hero.askQuestion')}</a>
          </div>
        </div>
      </div>
      <ThemedScene name="hero" dayAlt={t('hero.imageAlt')} nightAlt={t('hero.imageAltNight')} />
    </section>
  );
}
