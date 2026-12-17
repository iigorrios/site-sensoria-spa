import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    // /links era a árvore de links antiga; /bio substitui o Linktree.
    return [{ source: '/links', destination: '/bio', permanent: true }];
  },
};

export default withNextIntl(nextConfig);
