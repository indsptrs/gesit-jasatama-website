import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { tokensCss } from '../scripts/tokens.mjs';
import { en } from '../src/content/en.ts';
import { id } from '../src/content/id.ts';
import { DIVISIONS, routes, slugify } from '../src/content/routes.ts';
import { buildMessage, whatsappUrl, withMessage } from '../src/scripts/inquiry.ts';

const read = (url: string) => new URL(url).searchParams.get('text');

for (const t of [id, en])
  for (const d of DIVISIONS)
    test(`pesan WhatsApp ${t.lang}/${d} utuh setelah dikodekan`, () => {
      const { greeting, division, name, need } = t.inquiry.message;
      const message = buildMessage(greeting, [
        { label: division, value: t.divisions[d].name },
        { label: name, value: 'Bu "Sri" & Rekan <b>#1</b>' },
        { label: need, value: 'AC 2 unit?\n50% bocor + ganti filter é 你' },
      ]);
      const url = withMessage(whatsappUrl(null), message);
      assert.equal(read(url), message);
      assert.equal([...new URL(url).searchParams].length, 1);
      assert.ok(message.includes(`${division}: ${t.divisions[d].name}`));
    });

test('isian kosong terlihat di pesan, catatan ditambahkan di akhir', () => {
  assert.equal(buildMessage('Halo', [{ label: 'Nama', value: '  ' }], 'Setuju'), 'Halo\n\nNama: …\n\nSetuju');
});

test('nomor WhatsApp masuk ke alamat', () => {
  assert.equal(whatsappUrl('62812'), 'https://wa.me/62812');
});

test('kedua bahasa memiliki susunan isi yang sama', () => {
  const shape = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(shape)
      : value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).map(([key, v]) => [key, shape(v)]))
        : typeof value;
  assert.deepEqual(shape(id), shape(en));
});

test('URL dan id langkah unik', () => {
  const urls = Object.values(routes).flatMap((pair) => Object.values(pair));
  assert.equal(new Set(urls).size, urls.length);
  for (const t of [id, en])
    for (const d of DIVISIONS) {
      const ids = t.divisions[d].items.map((item) => slugify(item.name));
      assert.equal(new Set(ids).size, ids.length);
      assert.ok(ids.every(Boolean));
    }
});

test('tokens.css sesuai dengan tokens/*.json', () => {
  const squash = (css: string) => css.toLowerCase().replace(/\s+/g, '').replaceAll('"', "'");
  assert.equal(squash(readFileSync('src/styles/tokens.css', 'utf8')), squash(tokensCss()));
});
