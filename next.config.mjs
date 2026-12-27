import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // src/app/global-not-found.tsx: the root layout is under [lang], so no not-found.tsx covers every address.
  experimental: { globalNotFound: true },
};

export default withNextIntl(nextConfig);
