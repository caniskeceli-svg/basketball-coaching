import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Arayüz dosyalarında (.tsx) gömülü metin olmamalı: bütün metinler tr.json'dan gelir. */
const SRC = join(__dirname, '..');
function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return tsxFiles(p);
    return p.endsWith('.tsx') ? [p] : [];
  });
}
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const LETTER = /[A-Za-zÇĞİÖŞÜçğıöşü]/;

describe('gömülü metin yok', () => {
  for (const file of tsxFiles(SRC)) {
    it(file.replace(SRC, 'src'), () => {
      const code = stripComments(readFileSync(file, 'utf8'));
      const problems: string[] = [];
      // JSX metin düğümleri: >Metin</
      for (const m of code.matchAll(/>([^<>{}]*)<\//g)) if (LETTER.test(m[1]!)) problems.push(`JSX metni: "${m[1]!.trim()}"`);
      // Metin taşıyan özellikler
      for (const m of code.matchAll(/\b(aria-label|placeholder|title|alt)="([^"]*)"/g)) if (LETTER.test(m[2]!)) problems.push(`${m[1]}="${m[2]}"`);
      // Türkçe harf içeren dize sabitleri
      for (const m of code.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) if (/[çğıöşüÇĞİÖŞÜ]/.test(m[2]!)) problems.push(`dize: ${m[0]}`);
      expect(problems).toEqual([]);
    });
  }
});
