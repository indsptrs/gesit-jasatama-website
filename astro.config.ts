import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { pending } from './src/content/company';

const production = process.env.SITE_ENV === 'production';
if (production && (pending.length || !process.env.SITE_URL)) {
  throw new Error(`Build produksi ditolak. Lengkapi dulu:\n- ${[...pending, 'SITE_URL'].join('\n- ')}`);
}

export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  devToolbar: { enabled: false },
  trailingSlash: 'always',
  i18n: { locales: ['id', 'en'], defaultLocale: 'id' },
  // skrip selalu berupa file supaya CSP tidak perlu mengizinkan skrip inline
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
