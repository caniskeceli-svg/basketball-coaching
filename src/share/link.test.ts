import { lt } from '../i18n';
import type { LocalizedText } from '../plays/schema';
import { describe, expect, it } from 'vitest';
import { BUILTIN_PLAYS } from '../plays';
import { buildShareUrl, decodePlay, encodePlay, redactName } from './link';
import { playSchema, type Play } from '../plays/schema';

const APP = 'https://ornek.github.io/basketball-coaching/';
/** Beklenen: sayılar desimetreye yuvarlanır, iki dilli metinler şu anki dile ({tr,en} → tek metin) iner. */
const isTx = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v) && 'tr' in (v as object) && Object.values(v as object).every((x) => typeof x === 'string');
/** Paylaşım linki perspektif bilgilerini (roles, academy) taşımaz: oynatma için gerekmez. */
const round = ({ roles: _r, academy: _a, ...play }: Play) => JSON.parse(JSON.stringify(play, (_k, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : isTx(v) ? lt(v as LocalizedText) : v)));

/** Büyük bir oyun: 8 adım, 10 oyuncu, her adımda 4 ok, uzun metinler. */
function bigPlay(): Play {
  const steps = Array.from({ length: 8 }, (_, i) => ({
    players: Object.fromEntries(
      ['O1', 'O2', 'O3', 'O4', 'O5', 'D1', 'D2', 'D3', 'D4', 'D5'].map((id, k) => [id, { x: 1 + ((k * 1.37 + i * 2.11) % 13), y: 1 + ((k * 2.9 + i * 1.73) % 26) }]),
    ),
    ball: 'O1',
    arrows: i === 0 ? [] : [
      { type: 'cut', from: 'O2', via: [{ x: 5, y: 5 }] },
      { type: 'dribble', from: 'O1' },
      { type: 'screen', from: 'O4', order: 1 },
      { type: 'cut', from: 'O3', order: 2 },
    ],
    text: 'Bu adımda oyuncular hızla yer değiştirir ve boşluk oluşur. Herkes topu ve adamını görmeye devam eder.',
    focusNote: { '3': 'Sen perdeden çıkıp potaya kesiyorsun, elini kaldır!' },
  }));
  return playSchema.parse({ id: 'buyuk', title: 'Çok uzun bir deneme oyunu başlığı', category: 'pres-geri-donus', court: 'full', team: 'defense', difficulty: 3, summary: 'Paylaşım linkinin uzunluğunu sınamak için büyük bir oyun.', steps });
}

describe('paylaşım linki', () => {
  for (const play of BUILTIN_PLAYS) {
    it(`${play.id} kodlanıp aynen çözülüyor`, () => {
      const back = decodePlay(encodePlay(play));
      expect(back).not.toBeNull();
      expect({ ...back!, id: play.id }).toEqual(round(play));
    });
  }

  it('büyük oyun da gidip geliyor ve link makul uzunlukta', () => {
    const play = bigPlay();
    const url = buildShareUrl(play, APP);
    expect({ ...decodePlay(url.split('#/p/')[1]!)!, id: play.id }).toEqual(round(play));
    expect(url.length).toBeLessThan(3000);
  });

  it('hazır oyunların linkleri 2000 karakterin altında', () => {
    for (const play of BUILTIN_PLAYS) expect(buildShareUrl(play, APP).length).toBeLessThan(2000);
  });

  it('link URL içinde güvenli karakterler kullanır', () => {
    const url = buildShareUrl(BUILTIN_PLAYS[0]!, APP + '#/izle');
    expect(url.startsWith(APP + '#/p/1.')).toBe(true);
    expect(url.split('#')[1]).toMatch(/^[A-Za-z0-9+\-$./]+$/);
  });

  it('bozuk ya da yabancı veriyi reddeder', () => {
    expect(decodePlay('')).toBeNull();
    expect(decodePlay('1.bozukveri!!')).toBeNull();
    expect(decodePlay('2.' + encodePlay(BUILTIN_PLAYS[0]!).slice(2))).toBeNull();
  });

  it('şemada olmayan alanlar (kişisel veri) linke girmez', () => {
    const p = { ...BUILTIN_PLAYS[0]!, profile: { name: 'Zeynep', jersey: '12' }, owner: 'Zeynep' } as unknown as Play;
    const payload = encodePlay(p);
    const decoded = decodePlay(payload)!;
    expect(JSON.stringify(decoded)).not.toContain('Zeynep');
    expect(JSON.stringify(decoded)).not.toContain('jersey');
  });

  it('metinlerde geçen çocuk adı gizlenir', () => {
    const base = BUILTIN_PLAYS[0]!;
    const p: Play = { ...base, title: 'Zeynep için oyun', steps: base.steps.map((s, i) => (i === 1 ? { ...s, text: 'zeynep topu alır. Zeynepler değil.' } : s)) };
    const r = redactName(p, 'Zeynep', 'Oyuncu');
    expect(r.changed).toBe(true);
    const s = JSON.stringify(decodePlay(encodePlay(r.play)));
    expect(s).not.toMatch(/zeynep\b/i);
    expect(s).toContain('Zeynepler'); // başka kelimenin parçası olunca dokunmaz
    expect(redactName(base, '', 'x').changed).toBe(false);
  });
});
