import type { Tx } from './types';

/**
 * Ders kaynakları. Bir dersin kaynağı, konunun genel dayanağıdır; ders metni o kaynaktan
 * kelime kelime alınmış değildir. Hiçbir ders uzman onaylı değildir (review: 'internal').
 */
export type Source = { id: string; name: Tx; kind: 'rules' | 'coaching' | 'app'; note?: Tx };

export const SOURCES: Source[] = [
  {
    id: 'fiba-rules',
    kind: 'rules',
    name: { tr: 'FIBA Resmî Basketbol Kuralları (2024)', en: 'FIBA Official Basketball Rules (2024)' },
    note: { tr: 'Resmî kurallar. Okul, kulüp ve yaş liglerinde değişebilir.', en: 'Official rules. School, club and age leagues may differ.' },
  },
  {
    id: 'fiba-mini',
    kind: 'rules',
    name: { tr: 'FIBA Mini-Basketbol kuralları', en: 'FIBA Mini-Basketball rules' },
    note: { tr: 'Küçük yaşlar için uyarlanmış kurallar (alçak pota, küçük top). Ülkeden ülkeye değişir.', en: 'Rules adapted for young ages (lower basket, smaller ball). Vary by country.' },
  },
  {
    id: 'youth-guidelines',
    kind: 'coaching',
    name: { tr: 'Jr. NBA / USA Basketball çocuk basketbolu kılavuzları', en: 'Jr. NBA / USA Basketball youth guidelines' },
    note: { tr: 'Yaşa uygun oyun ve antrenman önerileri için genel dayanak.', en: 'General basis for age-appropriate play and practice.' },
  },
  {
    id: 'player-dev',
    kind: 'coaching',
    name: { tr: 'Oyuncu gelişimi müfredatları (USA Basketball, Canada Basketball LTD)', en: 'Player development curricula (USA Basketball, Canada Basketball LTD)' },
    note: { tr: 'Becerilerin yaşa göre sıralanması için genel dayanak.', en: 'General basis for ordering skills by age.' },
  },
  {
    id: 'man-to-man',
    kind: 'app',
    name: { tr: 'Uygulamanın adam adama savunma kural motoru', en: 'The app\'s man-to-man rule engine' },
    note: { tr: 'Top–adam–pota üçgeni gibi yaygın antrenör kuralları; kod: src/engine/manToMan.ts', en: 'Common coaching rules like the ball–man–basket triangle; code: src/engine/manToMan.ts' },
  },
  {
    id: 'app-team',
    kind: 'app',
    name: { tr: 'Basket Taktik ekibi (iç inceleme)', en: 'Basket Taktik team (internal review)' },
    note: { tr: 'Uzman antrenör incelemesinden geçmedi.', en: 'Not reviewed by an expert coach.' },
  },
  {
    id: 'match-rules',
    kind: 'app',
    name: { tr: 'Uygulamadaki maç oyununun kuralları', en: 'Rules of the in-app match game' },
    note: { tr: 'Oyun için basitleştirilmiş kurallardır, resmî kural değildir.', en: 'Simplified game rules, not official rules.' },
  },
];

export const findSource = (id: string) => SOURCES.find((s) => s.id === id);
