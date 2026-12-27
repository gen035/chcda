import { useLocale, useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';

import type { HomePage } from '@/lib/content';

export default function Homes({ entryId, homes }: { entryId: string; homes: HomePage['homes'] }) {
  const t = useTranslations('homes');
  // The Canadian format: the French one groups thousands with U+202F, which the font lacks.
  const numbers = new Intl.NumberFormat(`${useLocale()}-CA`);
  // Each side follows the square root of the area, so the squares are drawn to scale.
  const squares = [
    { ...homes.large, className: 'size size--large' },
    { ...homes.small, className: 'size size--small' },
  ];

  return (
    <section className="section" id="homes" data-ccid={entryId}>
      <div className="container split split--center">
        <div className="split__narrow">
          <h2>{homes.heading}</h2>
          <ReactMarkdown>{homes.body}</ReactMarkdown>
        </div>
        <div className="split__wide sizes">
          {squares.map(({ name, area, className }) => (
            <p key={className} className={className} style={{ flexGrow: Math.sqrt(area) }}>
              <strong>{name}</strong> <span>{t('about', { area: numbers.format(area) })}</span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
