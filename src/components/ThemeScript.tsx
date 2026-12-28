'use client';

/**
 * Light and dark mode. Light from 7:00 to 19:00 on the visitor's clock, dark otherwise, until the
 * header button is pressed; then remembers the choice in this browser. It runs in <head>, before
 * the first paint, so the page never flashes, and every minute, so an open page follows the hour.
 * `storage` and `pageshow` bring in a choice made in another tab, or before pressing Back.
 * React drops `data-theme` when the root layout remounts (the language link), so the script also
 * puts it back.
 *
 * It also opens and closes the small-screen menu until `HeaderMenu` takes over (`data-ready`): on a
 * slow connection that takes seconds, and browsers too old for React never get there.
 */
const SCRIPT = `(function () {
  var root = document.documentElement;
  var saved = null;

  function apply() {
    try { saved = localStorage.getItem('theme') || saved; } catch (e) {}
    var hour = new Date().getHours();
    var theme = (saved ? saved === 'dark' : hour < 7 || hour >= 19) ? 'dark' : 'light';
    if (root.getAttribute('data-theme') !== theme) root.setAttribute('data-theme', theme);
  }

  apply();
  new MutationObserver(apply).observe(root, { attributeFilter: ['data-theme'] });
  setInterval(apply, 60000);
  window.addEventListener('storage', apply);
  window.addEventListener('pageshow', apply);
  document.addEventListener('click', function (e) {
    var menu = document.querySelector('.menu-button:not([data-ready])');
    if (menu && !e.target.closest('.theme-button')) {
      menu.setAttribute('aria-expanded', menu.contains(e.target) && menu.getAttribute('aria-expanded') !== 'true');
    }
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
