import type { Lang } from './types';

/** Fakta lintas bahasa. Nilai yang masih contoh dicatat di `pending`. */
export const company = {
  name: 'PT Gesit Jasatama',
  /** Format internasional tanpa tanda plus, misalnya 62812xxxxxxx. */
  whatsapp: null as string | null,
  founded: '2019',
  address: { id: 'Jakarta Selatan, DKI Jakarta', en: 'South Jakarta, DKI Jakarta' } satisfies Record<Lang, string>,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jakarta+Selatan',
  hours: {
    id: { days: 'Senin–Jumat', time: '08.00–17.00 WIB' },
    en: { days: 'Monday–Friday', time: '08:00–17:00 WIB' },
  } satisfies Record<Lang, { days: string; time: string }>,
};

/** Data yang masih menunggu klien. Build produksi ditolak sampai daftar ini kosong. */
export const pending: string[] = [
  'Nomor WhatsApp',
  'Domain website',
  'Tahun berdiri dan perjalanan perusahaan',
  'Alamat kantor dan titik peta',
  'Wilayah layanan dan jam operasional',
  'Daftar pekerjaan dan jenis barang',
  'Status IDAK dan izin edar alat kesehatan',
  'Testimonial asli',
  'Pemeriksaan jawaban FAQ',
];
