import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    // llms.txt (resumo do site para IAs) servido como texto puro em UTF-8, para os acentos saírem certos.
    return [
      {
        source: '/llms.txt',
        headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }],
      },
    ];
  },
  async redirects() {
    // /links era a árvore de links antiga; /bio substitui o Linktree.
    return [{ source: '/links', destination: '/bio', permanent: true }];
  },
};

export default withNextIntl(nextConfig);
