// tokens/*.json -> src/styles/tokens.css. Jalankan `npm run tokens` setelah mengubah token.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const FONT = { Geist: "'Geist Variable'", 'IBM Plex Sans': "'IBM Plex Sans'" };

/** Ratakan token DTCG menjadi pasangan nama variabel dan nilai CSS. */
function flatten(node, path = []) {
  if (!('$value' in node)) return Object.entries(node).flatMap(([k, v]) => flatten(v, [...path, k]));
  const { $type, $value: v } = node;
  const css = {
    color: () => v.hex,
    // ukuran teks memakai rem supaya mengikuti pengaturan pengguna
    dimension: () => (path[0] === 'text' ? `${v.value / 16}rem` : `${v.value}px`),
    fontFamily: () => `${FONT[v]}, system-ui, Arial, sans-serif`,
    number: () => String(v),
  }[$type]();
  return [[`--${path.join('-')}`, css]];
}

export function tokensCss() {
  const read = (mode) =>
    flatten(JSON.parse(readFileSync(new URL(`../tokens/tokens.${mode}.json`, import.meta.url), 'utf8')));
  const mobile = read('mobile');
  const base = Object.fromEntries(mobile);
  const lines = (rows, pad) => rows.map(([k, v]) => `${pad}${k}: ${v};\n`).join('');
  const changed = read('desktop').filter(([k, v]) => base[k] !== v);
  return `/* Dibuat oleh scripts/tokens.mjs. Ubah nilainya di tokens/*.json. */
@theme static {
${lines(mobile, '  ')}}

@media (min-width: 768px) {
  :root {
${lines(changed, '    ')}  }
}
`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('../src/styles/tokens.css', import.meta.url), tokensCss());
}
