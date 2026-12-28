import type { APIRoute } from 'astro';

// Pratinjau tidak diblokir di sini supaya mesin pencari tetap membaca tanda noindex di halamannya.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`);
