import { useTranslations } from 'next-intl';

import type { Figure } from '@/lib/content';

export default function Figures({ figures }: { figures: Figure[] }) {
  const t = useTranslations('hero');

  return (
    <section className="figures" aria-label={t('figuresLabel')}>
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
