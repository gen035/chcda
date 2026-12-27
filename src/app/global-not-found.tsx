import { getLocale } from 'next-intl/server';

import RootLayout from './[lang]/layout';
import NotFound from './[lang]/not-found';

export { generateMetadata } from './[lang]/not-found';

/**
 * Addresses that match no route. Unlike a `notFound()` call, Next renders this page on the server.
 * The proxy names the language under /fr and /en; other addresses get the default language.
 */
export default async function GlobalNotFound() {
  const lang = await getLocale();

  return (
    <RootLayout params={Promise.resolve({ lang })}>
      <NotFound />
    </RootLayout>
  );
}
