import type { Tx } from './types';

/**
 * Ders kaynakları. Bir dersin kaynağı, konunun genel dayanağıdır; ders metni o kaynaktan
 * kelime kelime alınmış değildir. Hiçbir ders uzman onaylı değildir (review: 'internal').
 */
export type Source = { id: string; name: Tx; kind: 'rules' | 'coaching' | 'app'; note?: Tx; url?: string };

export const SOURCES: Source[] = [
  {
    id: 'fiba-rules',
    kind: 'rules',
    name: { tr: 'FIBA Resmî Basketbol Kuralları 2026 v1.1', en: 'FIBA Official Basketball Rules 2026 v1.1' },
    url: 'https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-1.pdf',
    note: { tr: '1 Ekim 2026’dan itibaren geçerli 5’e 5 kuralları. Kendi liginin talimatını kontrol et.', en: 'Five-on-five rules effective 1 October 2026. Check your competition’s regulations.' },
  },
  {
    id: 'fiba-mini',
    kind: 'rules',
    name: { tr: 'FIBA Mini-Basketbol kılavuzu', en: 'FIBA Mini-Basketball guide' },
    url: 'https://about.fiba.basketball/en/services/resource-hub/downloads',
    note: { tr: 'Küçük yaşlar için uyarlanmış kurallar (alçak pota, küçük top). Ülkeden ülkeye değişir.', en: 'Rules adapted for young ages (lower basket, smaller ball). Vary by country.' },
  },
  {
    id: 'youth-guidelines',
    kind: 'coaching',
    name: { tr: 'Jr. NBA / USA Basketball çocuk basketbolu kılavuzları', en: 'Jr. NBA / USA Basketball youth guidelines' },
    url: 'https://youthguidelines.nba.com/',
    note: { tr: 'Yaşa uygun oyun ve antrenman önerileri için genel dayanak.', en: 'General basis for age-appropriate play and practice.' },
  },
  {
    id: 'tbf-minikler',
    kind: 'rules',
    name: { tr: 'TBF Minikler Şenliği oyun kuralları', en: 'Turkish Basketball Federation mini-basketball festival rules' },
    url: 'https://www.tbf.org.tr/minikler-senligi/oyun-kurallari',
    note: { tr: 'Türkiye’deki organizasyon örneği. Sezonuna ve ligine ait talimatı koçuna sor.', en: 'An example from Türkiye. Ask your coach for your league’s current season rules.' },
  },
  {
    id: 'tbf-fiba-2026',
    kind: 'rules',
    name: { tr: 'TBF 2026 FIBA kural değişiklikleri', en: 'Turkish Basketball Federation summary of the 2026 FIBA changes' },
    url: 'https://tbf.org.tr/ligler/16848/haber/fiba-resmi-basketbol-kurallarindaki-degisiklikleri-yayimladi-2026-07-23',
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
    id: 'wabc',
    kind: 'coaching',
    name: { tr: 'FIBA WABC antrenör eğitim kılavuzları', en: 'FIBA WABC coaching manuals' },
    url: 'https://about.fiba.basketball/en/wabc-documents',
    note: { tr: 'Saha becerileri ve takım prensipleri için genel dayanak. Pozisyonlar Basket Taktik için özgün yazıldı.', en: 'General basis for court skills and team principles. The plays and reads are original to Basket Taktik.' },
  },
  {
    id: 'nba-stats',
    kind: 'coaching',
    name: { tr: 'NBA Stats istatistik sözlüğü', en: 'NBA Stats glossary' },
    url: 'https://www.nba.com/stats/help/glossary',
    note: { tr: 'İstatistik tanımları. Bu kaynak FIBA veya yerel lig kuralı belirlemez.', en: 'Statistical definitions. This source does not define FIBA or local competition rules.' },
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
