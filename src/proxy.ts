import type { NextRequest } from 'next/server';
import { hasLocale } from 'next-intl';
import createMiddleware from 'next-intl/middleware';

import { routing } from './i18n/routing';
import { ACCEPTED, COOKIE_DAYS, LOCALE_COOKIE, PERSONALIZATION_COOKIE } from './lib/consent';

// next-intl would write the language cookie without consent, so this file writes it instead.
const ignoringCookie = createMiddleware(routing);
// With the cookie enabled, next-intl also reads it to choose the language of `/`.
const readingCookie = createMiddleware({ ...routing, localeCookie: true });

export default function proxy(request: NextRequest) {
  const { pathname, protocol } = request.nextUrl;
  const personalization = request.cookies.get(PERSONALIZATION_COOKIE)?.value === ACCEPTED;
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;

  const handle = personalization && hasLocale(routing.locales, remembered) ? readingCookie : ignoringCookie;
  const response = handle(request);

  // The language of the page being visited. `/` has none: it redirects to a page that does.
  const visited = routing.locales.find((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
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
