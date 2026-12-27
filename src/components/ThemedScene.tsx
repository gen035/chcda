'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';

import heroDay from '@/images/hero-day.svg';
import heroDayAnimated from '@/images/hero-day-animated.svg';
import heroNight from '@/images/hero-night.svg';
import heroNightAnimated from '@/images/hero-night-animated.svg';
import notFoundDay from '@/images/not-found-day.svg';
import notFoundDayAnimated from '@/images/not-found-day-animated.svg';
import notFoundNight from '@/images/not-found-night.svg';
import notFoundNightAnimated from '@/images/not-found-night-animated.svg';

// Imported, not served from public/: the address then changes with the drawing. The stylesheet
// depends on its proportions, so a browser must never pair it with an older copy.
const FILES = {
  hero: {
    day: { still: heroDay, animated: heroDayAnimated },
    night: { still: heroNight, animated: heroNightAnimated },
  },
  'not-found': {
    day: { still: notFoundDay, animated: notFoundDayAnimated },
    night: { still: notFoundNight, animated: notFoundNightAnimated },
  },
};

interface ThemedSceneProps {
  name: keyof typeof FILES;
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
    { files: FILES[name].day, theme: 'only-light', alt: dayAlt },
    { files: FILES[name].night, theme: 'only-dark', alt: nightAlt },
  ];

  return (
    <div className="scene">
      {scenes.map(({ files, theme, alt }) => (
        <picture className={theme} key={theme}>
          <source media="(prefers-reduced-motion: reduce)" srcSet={files.still.src} />
          <Image
            className={className}
            src={paused ? files.still : files.animated}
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
