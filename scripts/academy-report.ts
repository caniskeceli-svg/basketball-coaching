/**
 * Akademi içerik raporu: doğrulama sonucu, akademi başına gerçek ders sayısı ve ders listesi (Markdown).
 * Kullanım: npx vite-node scripts/academy-report.ts [çıktı.md]
 */
import { writeFileSync } from 'node:fs';
import { LESSONS, UNITS } from '../src/academy';
import { CATEGORIES } from '../src/academy/academies';
import { academyReport, validateLessons } from '../src/academy/validate';
import { SCENARIOS } from '../src/match/scenario';

const lines: string[] = [];
const issues = validateLessons(LESSONS);
lines.push(`Doğrulama: ${issues.length ? issues.length + ' sorun' : 'temiz'}`, '');
for (const r of academyReport(LESSONS)) lines.push(`- ${r.id}: ${r.real} gerçek ders / ${r.total} kayıt (hedef ${r.target})`);
const cats = new Map<string, number>();
for (const l of LESSONS) cats.set(l.cat, (cats.get(l.cat) ?? 0) + 1);
lines.push('', '| Kategori | Ders |', '|---|---|');
for (const [c, n] of cats) lines.push(`| ${CATEGORIES[c as keyof typeof CATEGORIES].title.tr} | ${n} |`);
const kinds = new Map<string, number>();
for (const l of LESSONS) for (const b of l.blocks) kinds.set(b.t, (kinds.get(b.t) ?? 0) + 1);
lines.push('', 'Blok türleri: ' + [...kinds].map(([k, n]) => `${k} ${n}`).join(', '), `Maç senaryoları: ${SCENARIOS.length}`, '');
for (const u of UNITS) {
  lines.push(`### ${u.title.tr} — ${u.question.tr}`, '', '| # | Kimlik | Ders | Kategori | Zorluk | Etkileşimler |', '|---|---|---|---|---|---|');
  for (const l of LESSONS.filter((x) => x.unit === u.id)) {
    const k = [...new Set(l.blocks.map((b) => b.t))].filter((t) => t !== 'learn').join(', ');
    lines.push(`| ${l.order} | \`${l.id}\` | ${l.title.tr} | ${CATEGORIES[l.cat].title.tr} | ${l.diff} | ${k} |`);
  }
  lines.push('');
}
const out = lines.join('\n');
if (process.argv[2]) writeFileSync(process.argv[2], out);
else console.log(out);
