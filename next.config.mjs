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
      // Imagens e vídeos da pasta public: 30 dias no navegador (sem hash no nome,
      // por isso não usamos "immutable"); depois revalida em segundo plano.
      {
        source: '/:dir(images|videos|fonts)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ];
  },
  async redirects() {
    // /links era a árvore de links antiga; /bio substitui o Linktree.
    return [{ source: '/links', destination: '/bio', permanent: true }];
  },
};

export default withNextIntl(nextConfig);
