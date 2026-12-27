'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';

interface ThemedSceneProps {
  /** Files in public/images: `<name>-{day,night}.svg` and their `-animated` versions. */
  name: 'hero' | 'not-found';
  className: string;
  dayAlt: string;
  nightAlt: string;
}

const subscribeNever = () => () => {};

/**
 * The day or night illustration, following the theme, with a button that pauses it: the animation
 * of an SVG in `<img>` cannot be stopped, so the still file takes its place. Visitors who ask for
 * less motion only get the still one. Both themes load eagerly so that a page printed from dark
 * mode has the light one.
 */
export default function ThemedScene({ name, className, dayAlt, nightAlt }: ThemedSceneProps) {
  const t = useTranslations('scene');
  const [paused, setPaused] = useState(false);
  // False in the server HTML: without JavaScript there is no button that would do nothing.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const scenes = [
    { time: 'day', theme: 'only-light', alt: dayAlt },
    { time: 'night', theme: 'only-dark', alt: nightAlt },
  ];

  return (
    <div className="scene">
      {scenes.map(({ time, theme, alt }) => (
        <picture className={theme} key={time}>
          <source media="(prefers-reduced-motion: reduce)" srcSet={`/images/${name}-${time}.svg`} />
          <Image
            className={className}
            src={`/images/${name}-${time}${paused ? '' : '-animated'}.svg`}
            width={3200}
            height={560}
            alt={alt}
            loading="eager"
            unoptimized
          />
        </picture>
      ))}
      {hydrated && (
        <button
          className="scene__toggle"
          type="button"
          aria-label={t(paused ? 'play' : 'pause')}
          onClick={() => setPaused(!paused)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d={paused ? 'M6 3.5 L17 10 L6 16.5 Z' : 'M5 3.5H8.5V16.5H5Z M11.5 3.5H15V16.5H11.5Z'} fill="currentColor" />
          </svg>
        </button>
      )}
    </div>
  );
}
