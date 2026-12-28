export type MessageRow = { label: string; value: string };

/** Menyusun pesan. Baris yang masih kosong ditulis "…" supaya terlihat di pratinjau. */
export function buildMessage(greeting: string, rows: MessageRow[], note?: string): string {
  const lines = rows.map(({ label, value }) => `${label}: ${value.trim() || '…'}`);
  return [greeting, '', ...lines, ...(note ? ['', note] : [])].join('\n');
}

/** Tanpa nomor, WhatsApp meminta pengguna memilih kontak. Nomor resmi masih menunggu klien. */
export const whatsappUrl = (number: string | null) => `https://wa.me/${number ?? ''}`;

export const withMessage = (url: string, message: string) => `${url}?text=${encodeURIComponent(message)}`;
