import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // `@svia/schema` est publié en TypeScript brut : Next doit le compiler.
  transpilePackages: ['@svia/schema'],

  // Le monorepo remonte au-dessus de apps/dashboard.
  outputFileTracingRoot: join(here, '../../'),

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
};

export default nextConfig;
