# Website PT Gesit Jasatama

Company profile dua bahasa (Indonesia dan Inggris) berbasis Astro, TypeScript, dan Tailwind CSS. Hasil build berupa HTML statis untuk Cloudflare Pages. Tidak ada database, dan isian formulir tidak disimpan.

## Menjalankan

Perlu Node.js 22.18 atau lebih baru.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # periksa tipe, lalu tulis ke dist/
npm test         # pesan WhatsApp, kesesuaian dua bahasa, token
npm run lint
```

## Mengubah isi

| Yang diubah                              | Lokasi                                          |
| ---------------------------------------- | ----------------------------------------------- |
| Teks halaman                             | `src/content/id.ts` dan `src/content/en.ts`     |
| Nomor WhatsApp, alamat, jam kerja, tahun | `src/content/company.ts`                        |
| Alamat URL                               | `src/content/routes.ts`                         |
| Warna, ukuran teks, jarak                | `tokens/*.json`, lalu jalankan `npm run tokens` |
| Bentuk gedung 3D                         | `src/scripts/building/geometry.ts`              |

Menambah atau menghapus layanan juga perlu menyesuaikan `SPOTS` di `geometry.ts`, karena setiap layanan menunjuk satu benda di gedung.

## Rilis

Tanpa pengaturan apa pun, semua halaman diberi `noindex`. Untuk rilis, isi `SITE_ENV=production` dan `SITE_URL` di Cloudflare Pages.

Build produksi ditolak selama daftar `pending` di `src/content/company.ts` belum kosong. Hapus setiap baris setelah datanya diganti dengan data asli dari klien.
