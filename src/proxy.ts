import type { NextRequest } from 'next/server';
import { hasLocale } from 'next-intl';
import createMiddleware from 'next-intl/middleware';

import { routing } from './i18n/routing';
import { ACCEPTED, COOKIE_DAYS, LOCALE_COOKIE, PERSONALIZATION_COOKIE } from './lib/consent';

// next-intl would write the language cookie without consent, so this file writes it instead.
const ignoringCookie = createMiddleware(routing);
// Sends `/` to the remembered language. Only used with a valid cookie, which next-intl reads before
// the browser's language, so the latter never decides.
const readingCookie = createMiddleware({ ...routing, localeDetection: true, localeCookie: true });

export default function proxy(request: NextRequest) {
  const { pathname, protocol } = request.nextUrl;
  const personalization = request.cookies.get(PERSONALIZATION_COOKIE)?.value === ACCEPTED;
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;

  // Only `/` has no language in its address, so only there is the cookie read. Elsewhere next-intl
  // would also write it, including on a 404 page.
  const readsCookie = pathname === '/' && personalization && hasLocale(routing.locales, remembered);
  const response = (readsCookie ? readingCookie : ignoringCookie)(request);

  // The home page being visited. Any other address may be a 404 page, which must not change the
  // preference, so the browser stores the language of the other pages (see CookieBanner).
  const visited = routing.locales.find((locale) => pathname === `/${locale}`);
  // Link prefetches must not count as visits, or the language link would change the preference.
  const destination = request.headers.get('sec-fetch-dest');

  if (!personalization) {
    if (remembered !== undefined) response.cookies.set(LOCALE_COOKIE, '', { path: '/', maxAge: 0 });
  } else if (visited && (destination === null || destination === 'document')) {
    response.cookies.set(LOCALE_COOKIE, visited, {
      path: '/',
      maxAge: COOKIE_DAYS * 24 * 60 * 60,
      sameSite: 'lax',
      secure: protocol === 'https:',
    });
  }

  // Where `/` leads depends on the visitor, so no cache may keep the redirect.
  if (pathname === '/') response.headers.set('Cache-Control', 'private, no-store');

  return response;
}

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(fr|en)/:path*']
};
