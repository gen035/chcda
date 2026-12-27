'use client';

/**
 * Light and dark mode. Follows the device until the header button is pressed, then remembers the
 * choice in this browser. It runs in <head>, before the first paint, so the page never flashes.
 * React drops `data-theme` when the root layout remounts (the language link), so the script also
 * puts it back.
 */
const SCRIPT = `(function () {
  var root = document.documentElement;
  var device = window.matchMedia('(prefers-color-scheme: dark)');
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}

  function apply() {
    var theme = (saved ? saved === 'dark' : device.matches) ? 'dark' : 'light';
    if (root.getAttribute('data-theme') !== theme) root.setAttribute('data-theme', theme);
  }

  apply();
  new MutationObserver(apply).observe(root, { attributeFilter: ['data-theme'] });
  device.addEventListener('change', apply);
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.theme-button')) return;
    saved = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', saved); } catch (e) {}
    apply();
  });
})();`;

/** Executes from the server HTML only; React warns about a script it renders itself. */
export default function ThemeScript() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
