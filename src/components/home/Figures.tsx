import { useTranslations } from 'next-intl';

import type { Figure } from '@/lib/content';

export default function Figures({ entryId, figures }: { entryId: string; figures: Figure[] }) {
  const t = useTranslations('hero');

  return (
    <section className="figures" aria-label={t('figuresLabel')} data-ccid={entryId}>
      <div className="container figures__grid">
        {figures.map((figure, index) => (
          <p key={index}>
            <strong>{figure.value}</strong> {figure.label}
          </p>
        ))}
      </div>
    </section>
  );
}
