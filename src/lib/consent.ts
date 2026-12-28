// The visitor's cookie choice. The proxy imports the names; everything that reads or writes
// cookies here runs in the browser only.
import Cookies from 'js-cookie';

// The cookie policy describes these names. A refusal is the absence of the cookie.
export const CHOICE_COOKIE = 'BANNER_SEEN';
export const ANALYTICS_COOKIE = 'ANALYTICS';
export const PERSONALIZATION_COOKIE = 'PERSO';
export const LOCALE_COOKIE = 'NEXT_LOCALE';
export const ACCEPTED = 'true';
export const COOKIE_DAYS = 365;
/** Class of the 404 page (styles/blocks/_not-found.scss), which must never change the remembered language. */
export const NOT_FOUND_CLASS = 'not-found';

export const GA_ID = process.env.NEXT_PUBLIC_GA ?? '';
const GA_COOKIE = /^(_ga$|_ga_|_gid$|_gat|_gac_)/;

export interface Choice {
  analytics: boolean;
  personalization: boolean;
}

export interface Consent extends Choice {
  /** The visitor has made a choice. */
  decided: boolean;
}

const listeners = new Set<() => void>();
let snapshot: Consent | undefined;
/** Tells the other tabs that the choice has changed. */
let channel: BroadcastChannel | undefined;

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Returns the same object until a value changes, as `useSyncExternalStore` requires. Pass `null` as
 * the server snapshot: the cookies are not known on the server or during hydration.
 */
export function readConsent(): Consent {
  const decided = Cookies.get(CHOICE_COOKIE) === ACCEPTED;
  const analytics = Cookies.get(ANALYTICS_COOKIE) === ACCEPTED;
  const personalization = Cookies.get(PERSONALIZATION_COOKIE) === ACCEPTED;
  if (
    snapshot?.decided !== decided ||
    snapshot.analytics !== analytics ||
    snapshot.personalization !== personalization
  ) {
    snapshot = { decided, analytics, personalization };
  }
  return snapshot;
}

function store(name: string, value: string | null) {
  if (value === null) {
    Cookies.remove(name, { path: '/' });
  } else {
    Cookies.set(name, value, {
      expires: COOKIE_DAYS,
      path: '/',
      sameSite: 'lax',
      secure: window.location.protocol === 'https:',
    });
  }
}

/**
 * Remembers the page's language if personalization is accepted, and forgets it otherwise.
 * The 404 page only forgets: its language is not one the visitor chose.
 */
export function syncLocaleCookie(locale: string) {
  if (!readConsent().personalization) store(LOCALE_COOKIE, null);
  else if (!document.querySelector(`.${NOT_FOUND_CLASS}`)) store(LOCALE_COOKIE, locale);
}

/** Google Analytics sets its cookies on the registrable domain, so every parent domain is tried. */
function removeAnalyticsCookies() {
  const labels = window.location.hostname.split('.');
  // `undefined` is the host-only cookie. The browser ignores a domain it does not allow.
  const domains = [undefined, ...labels.slice(0, -1).map((_, i) => labels.slice(i).join('.'))];
  for (const name of Object.keys(Cookies.get()).filter((name) => GA_COOKIE.test(name))) {
    for (const domain of domains) Cookies.remove(name, { path: '/', domain });
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

/**
 * Brings this tab in line with a choice that another tab may have changed. `analytics` comes from
 * that tab when it says so, since its cookies can arrive after its message (WebKit).
 */
function applyConsent(analytics = readConsent().analytics) {
  if (!analytics) {
    // The id of the inline script in `GoogleAnalytics` from @next/third-parties: ours is running.
    // A data layer proves nothing, as browser extensions define one too.
    const running = document.getElementById('_next-ga-init') !== null;
    // Google's opt-out switch, so that nothing is sent or written again while the page unloads.
    if (running) Object.assign(window, { [`ga-disable-${GA_ID}`]: true });
    removeAnalyticsCookies();
    if (running) {
      window.location.reload();
      return;
    }
  }
  notify();
}

if (typeof window !== 'undefined') {
  // The channel also reaches hidden tabs. The events cover a page restored by Back, and browsers
  // without the channel.
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel('consent');
    channel.addEventListener('message', ({ data }: MessageEvent<boolean>) => {
      applyConsent(data);
      // Read the cookies again once they have surely arrived, so that the banner goes away.
      setTimeout(() => applyConsent(), 500);
    });
  }
  window.addEventListener('pageshow', () => applyConsent());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') applyConsent();
  });
}

export function saveConsent({ analytics, personalization }: Choice, locale: string) {
  store(CHOICE_COOKIE, ACCEPTED);
  store(ANALYTICS_COOKIE, analytics ? ACCEPTED : null);
  store(PERSONALIZATION_COOKIE, personalization ? ACCEPTED : null);
  syncLocaleCookie(locale);
  channel?.postMessage(analytics);
  applyConsent();
}
