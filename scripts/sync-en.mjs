// tr.json'daki anahtarları en.json'a taşır: var olan çevirileri korur, eksikleri "TODO" yapar,
// fazlalıkları siler. Kullanım: node scripts/sync-en.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../src/i18n/', import.meta.url);
const tr = JSON.parse(readFileSync(new URL('tr.json', dir), 'utf8'));
const en = JSON.parse(readFileSync(new URL('en.json', dir), 'utf8'));
const sync = (src, dst) =>
  Object.fromEntries(
    Object.entries(src).map(([k, v]) =>
      typeof v === 'object' ? [k, sync(v, typeof dst?.[k] === 'object' ? dst[k] : {})] : [k, typeof dst?.[k] === 'string' && dst[k] ? dst[k] : 'TODO'],
    ),
  );
writeFileSync(new URL('en.json', dir), JSON.stringify(sync(tr, en), null, 2) + '\n');
console.log('en.json güncellendi');
