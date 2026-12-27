import { useTranslations } from 'next-intl';

import type { HomePage } from '@/lib/content';

export default function Figures({ figures }: { figures: HomePage['figures'] }) {
  const t = useTranslations('hero');

  return (
    <section className="figures" aria-label={t('figuresLabel')} data-ccid={figures.id}>
      <div className="container figures__grid">
        {figures.items.map((figure, index) => (
          <p key={index}>
            <strong>{figure.value}</strong> {figure.label}
          </p>
        ))}
      </div>
    </section>
  );
}
