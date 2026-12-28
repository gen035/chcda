import { useTranslations } from 'next-intl';

import type { HomePage } from '@/lib/content';
import Actions from '../Actions';
import ThemedScene from '../ThemedScene';

export default function Hero({ hero }: { hero: HomePage['hero'] }) {
  const t = useTranslations();

  return (
    <section className="hero" data-ccid={hero.id}>
      <div className="container hero__content">
        <h1 className="hero__title">{hero.heading}</h1>
        <div className="hero__intro">
          <p className="hero__text">{hero.intro}</p>
          <Actions buttons={hero.buttons} />
        </div>
      </div>
      <ThemedScene name="hero" dayAlt={t('hero.imageAlt')} nightAlt={t('hero.imageAltNight')} />
    </section>
  );
}
