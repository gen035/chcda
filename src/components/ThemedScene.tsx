import Image from 'next/image';

interface ThemedSceneProps {
  /** Files in public/images: `<name>-{day,night}.svg` and their `-animated` versions. */
  name: 'hero' | 'not-found';
  className: string;
  dayAlt: string;
  nightAlt: string;
}

/**
 * The day or night illustration, following the theme; the still one for visitors who ask for less
 * motion. Both load eagerly so that a page printed from dark mode has the light one.
 */
export default function ThemedScene({ name, className, dayAlt, nightAlt }: ThemedSceneProps) {
  const scenes = [
    { time: 'day', theme: 'only-light', alt: dayAlt },
    { time: 'night', theme: 'only-dark', alt: nightAlt },
  ];

  return scenes.map(({ time, theme, alt }) => (
    <picture className={theme} key={time}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/images/${name}-${time}.svg`} />
      <Image
        className={className}
        src={`/images/${name}-${time}-animated.svg`}
        width={1440}
        height={560}
        alt={alt}
        loading="eager"
        unoptimized
      />
    </picture>
  ));
}
