'use client';

import { openCookieSettings } from './CookieModal';

export default function CookieSettingsButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button className={className} type="button" onClick={(event) => openCookieSettings(event.currentTarget)}>
      {children}
    </button>
  );
}
