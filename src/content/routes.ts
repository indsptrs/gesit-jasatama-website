import type { Division, Lang } from './types';

export const LANGS = ['id', 'en'] as const satisfies readonly Lang[];
export const DIVISIONS = ['maintenance', 'it', 'trading'] as const satisfies readonly Division[];

export type Page = 'home' | Division | 'about' | 'testimonials';

/** Satu-satunya sumber pasangan URL untuk menu, hreflang, dan sitemap. */
export const routes: Record<Page, Record<Lang, string>> = {
  home: { id: '/', en: '/en/' },
  maintenance: { id: '/perawatan-bangunan/', en: '/en/building-maintenance/' },
  it: { id: '/solusi-it/', en: '/en/it-solutions/' },
  trading: { id: '/general-trading/', en: '/en/general-trading/' },
  about: { id: '/tentang/', en: '/en/about/' },
  testimonials: { id: '/testimoni/', en: '/en/testimonials/' },
};

/** Potongan URL terakhir, dipakai juga sebagai id langkah divisi di beranda. */
export const slugOf = (division: Division, lang: Lang) => routes[division][lang].split('/').at(-2)!;

/** Nama bagian di dalam halaman, dipakai sebagai id dan tautan #. */
export const anchors = {
  id: { services: 'layanan', contact: 'kontak', faq: 'pertanyaan', write: 'tulis' },
  en: { services: 'services', contact: 'contact', faq: 'questions', write: 'write' },
} as const satisfies Record<Lang, Record<string, string>>;

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Halaman selain beranda, dalam bentuk yang diminta getStaticPaths. */
export const subPages = (lang: Lang) =>
  ([...DIVISIONS, 'about', 'testimonials'] as const).map((page) => ({
    params: { page: routes[page][lang].split('/').at(-2)! },
    props: { page },
  }));
