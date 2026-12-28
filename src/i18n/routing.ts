import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ['fr', 'en'],

  // Where `/` leads, whatever the browser's language
  defaultLocale: 'fr',
  localeDetection: false,

  // Storing the language needs consent: src/proxy.ts handles the cookie
  localeCookie: false,

  // Pages carry their own `hreflang` links. The header would assume that both languages share a path.
  alternateLinks: false
});
