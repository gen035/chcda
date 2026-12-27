'use client';

import { useEffect, useRef, useState } from 'react';

interface HeaderMenuProps {
  label: string;
  openText: string;
  closeText: string;
  /** The links and buttons of the navigation. */
  children: React.ReactNode;
}

const NAV_ID = 'main-nav';

/**
 * The main navigation, with the button that opens it as a panel on small screens. The stylesheet
 * hides the button on large screens, where the navigation is always visible.
 */
export default function HeaderMenu({ label, openText, closeText, children }: HeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // Takes over from ThemeScript, which may already have opened the menu.
  useEffect(() => {
    button.current!.dataset.ready = '';
    if (button.current!.getAttribute('aria-expanded') === 'true') setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const header = button.current!.closest('header')!;
    const close = () => setOpen(false);

    // `click`, not `pointerdown`: closing any earlier would let the click reach the page below.
    const onClick = ({ target }: MouseEvent) => {
      if (!header.contains(target as Element) || (target as Element).closest('a')) close();
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') return;
      close();
      button.current!.focus();
    };
    // Tabbing past the last item would otherwise move behind the panel.
    const onFocusIn = ({ target }: FocusEvent) => {
      if (!header.contains(target as Element)) close();
    };

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open]);

  return (
    <>
      <button
        className="menu-button"
        type="button"
        aria-expanded={open}
        aria-controls={NAV_ID}
        suppressHydrationWarning
        ref={button}
        onClick={() => setOpen(!open)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d={open ? 'M3.5 3.5L16.5 16.5M16.5 3.5L3.5 16.5' : 'M1 4H19M1 10H19M1 16H19'}
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        {open ? closeText : openText}
      </button>
      <nav className="main-nav" id={NAV_ID} aria-label={label}>
        {children}
      </nav>
    </>
  );
}
