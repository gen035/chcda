import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // src/app/global-not-found.tsx: the root layout is under [lang], so no not-found.tsx covers every address.
  experimental: { globalNotFound: true },
  // The image names carry no hash, so they are never `immutable`: a replaced file shows within a day.
  headers: async () => [
    {
      source: '/images/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
    },
  ],
};

export default withNextIntl(nextConfig);
