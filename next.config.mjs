import { existsSync, readdirSync } from 'node:fs';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Liste des photos présentes dans public/ (utilisée par lib/photos.ts)
const sitePhotos = ['photos', 'tournois', 'about'].flatMap((dir) =>
  existsSync(`./public/${dir}`)
    ? readdirSync(`./public/${dir}`)
        .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
        .map((f) => `${dir}/${f}`)
    : []
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: { SITE_PHOTOS: JSON.stringify(sitePhotos) },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
