import type { APIRoute } from 'astro';
import { LANGS, routes } from '../content/routes';

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const entries = Object.values(routes).flatMap((pair) => {
    const alternates = [...LANGS.map((lang) => [lang, pair[lang]]), ['x-default', pair.id]]
      .map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${url(path!)}"/>`)
      .join('');
    return LANGS.map((lang) => `<url><loc>${url(pair[lang])}</loc>${alternates}</url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
