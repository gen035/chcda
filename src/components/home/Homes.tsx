import { useLocale, useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';

import type { HomePage } from '@/lib/content';

export default function Homes({ homes }: { homes: HomePage['homes'] }) {
  const t = useTranslations('homes');
  // The Canadian format: the French one groups thousands with U+202F, which the font lacks.
  const numbers = new Intl.NumberFormat(`${useLocale()}-CA`);
  // Each side follows the square root of the area, so the squares are drawn to scale.
  const squares = [
    { ...homes.large, modifier: 'home-sizes__square--large' },
    { ...homes.small, modifier: 'home-sizes__square--small' },
  ];

  return (
    <section className="section" id="homes" data-ccid={homes.id}>
      <div className="container split split--center">
        <div className="split__narrow">
          <h2 className="section__title">{homes.heading}</h2>
          <ReactMarkdown>{homes.body}</ReactMarkdown>
        </div>
        <div className="split__wide home-sizes">
          {squares.map(({ name, area, modifier }) => (
            <p
              className={`home-sizes__square ${modifier}`}
              key={modifier}
              style={{ flexGrow: Math.sqrt(area) }}
            >
              <strong className="home-sizes__name">{name}</strong>{' '}
              <span className="home-sizes__area">{t('about', { area: numbers.format(area) })}</span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
