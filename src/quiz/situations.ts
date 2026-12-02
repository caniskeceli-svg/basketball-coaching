import type { Point } from '../lib/geom';
import { placeManToMan } from '../engine/manToMan';
import { BASE_FORMATION, SPOTS } from '../engine/spots';
import type { DefenderRole } from '../engine/types';
import { DEFENSE_IDS, defenseIdOf, offenseIdOf, type LocalizedText, type OffenseId, type PlayerPositions, type Position } from '../plays/schema';
import SITUATIONS_EN from '../i18n/situations.en.json';

/**
 * Elle yazılmış quiz durumları: "şu oldu, sen nereye gidersin?" Her pozisyona 6 durum
 * (4 hücum + 2 savunma). Savunma durumlarında doğru yer kural motorundan gelir;
 * hücum durumlarında hedef burada yazılıdır. Metinler kısa: en fazla iki cümle.
 */
export type SituationDef = {
  id: string;
  position: Position;
  team: 'offense' | 'defense';
  /** Kısa başlık: "Pas ver ve kaç". */
  title: string;
  /** Soru: ne oldu, ne yapmalısın? */
  text: string;
  explanation: string;
  /** Hücumcuların yeri (soru sorulan hücumcu için başlangıç yeri). */
  offense?: Partial<Record<OffenseId, Point>>;
  /** Topu tutan hücumcu ya da havadaki top. */
  ball: OffenseId | Point;
  /** Soru sorulan oyuncunun başlangıç yeri. Hücumda verilmezse offense'teki yeri. */
  start?: Point;
  /** Hücum sorusunun doğru yeri. Savunmada kural motoru hesaplar. */
  target?: Point;
  /** Doğru sayılma yarıçapı (varsayılan 1,2 m). Hızlı hücum gibi daha serbest yerler için büyük. */
  radius?: number;
  /** Hücum sorusunda savunmacılar da çizilsin mi (perde gibi durumlar). */
  showDefense?: boolean;
};

const P = (x: number, y: number): Point => ({ x, y });
const S = SPOTS;

export const SITUATION_DEFS: SituationDef[] = [
  // ——— 1: Oyun kurucu ———
  {
    id: 'top-getir', position: 1, team: 'offense', title: 'Hücumu başlat',
    text: 'Topu geri sahadan getirdin, arkadaşların yerinde. Hücuma başlamak için nereye sürersin?',
    explanation: '1 hücumu tepeden başlatır. Oradan iki kanadı da görür, iki tarafa da pas atabilir.',
    offense: { O1: P(7.5, 13.2) }, ball: 'O1', target: S.top,
  },
  {
    id: 'pas-ver-kac', position: 1, team: 'offense', title: 'Pas ver ve kaç',
    text: 'Topu sağ kanattaki 2\'ye verdin. Pas ver ve kaç! Nereye koşarsın?',
    explanation: 'Pas verince potaya kat et. Savunman topa bakarken boşa çıkarsın ve geri pası alırsın.',
    ball: 'O2', target: P(7.4, 2.8),
  },
  {
    id: 'ilk-pas', position: 1, team: 'offense', title: 'Ribaunddan sonra',
    text: '5 ribaundu aldı, hızlı hücuma çıkacağız. İlk pası almak için nereye gidersin?',
    explanation: 'Ribaundun alındığı tarafta, yan çizgiye yakın, serbest atış hizasına git. 5 seni kolayca görür, pas güvenli olur.',
    offense: { O1: P(7.5, 8.2), O2: P(11.8, 11.5), O3: P(3.2, 11.0), O4: P(4.6, 3.4), O5: P(9.6, 1.9) },
    ball: 'O5', target: P(13.2, 5.8), radius: 1.5,
  },
  {
    id: 'kanadi-doldur', position: 1, team: 'offense', title: 'Boşluğu doldur',
    text: 'Top sol köşede 4\'te. 3 kanattan potaya kat etti, sol kanat boş kaldı. Nereye gidersin?',
    explanation: 'Boş kalan kanadı doldur. 4\'ün pas atacak birine ihtiyacı var ve oyuncular arası boşluk korunur.',
    offense: { O3: P(6.3, 2.6) }, ball: 'O4', target: S.lWing,
  },
  {
    id: 'd1-topa-bas', position: 1, team: 'defense', title: 'Topu süreni tut',
    text: 'Senin adamın 1 topu tepede sürüyor. Onu tutmak için nerede durursun?',
    explanation: 'Adamına bir kol boyu yakın, onunla pota arasında dur. Şut atamasın, yanından geçemesin.',
    ball: 'O1', start: P(7.5, 4.2),
  },
  {
    id: 'd1-yardim', position: 1, team: 'defense', title: 'Yardım tarafı',
    text: 'Top sol köşede, senin adamın sağ tarafta. Nerede durursun?',
    explanation: 'Top öbür taraftayken adamından biraz uzaklaş, sahanın ortasına kay. Hem topu hem adamını görürsün.',
    offense: { O1: S.rSlot, O2: S.rWing, O3: S.lWing, O4: S.lCorner, O5: S.lBlock }, ball: 'O4', start: P(11.0, 9.4),
  },

  // ——— 2: Şutör ———
  {
    id: 'kose-kay', position: 2, team: 'offense', title: 'Sürüşte köşeye kay',
    text: '1 tepeden içeri sürüyor. Sen sağ kanattasın. Nereye gidersin?',
    explanation: 'Arkadaşın içeri sürerken köşeye kay. Savunman ona yardıma giderse köşede boş kalırsın.',
    offense: { O1: P(8.0, 4.8) }, ball: 'O1', target: S.rCorner,
  },
  {
    id: 'arka-kapi', position: 2, team: 'offense', title: 'Arka kapı',
    text: 'Savunman pas yolunu kapatıyor, 1 sana pas atamıyor. Ne yaparsın, nereye koşarsın?',
    explanation: 'Savunman öne çıktıysa arkasından potaya kat et. 1 sana yerden pas verir, kolay sayı!',
    offense: { O5: S.lBlock }, ball: 'O1', target: P(8.6, 2.4), showDefense: true,
  },
  {
    id: 'sag-koridor', position: 2, team: 'offense', title: 'Hızlı hücum',
    text: 'Hızlı hücum! 1 topu ortadan sürüyor, sen sağ koridordasın. Nereye koşarsın?',
    explanation: 'Yan çizgiye yakın, geniş koş ve potaya köşeden gel. Ortayı 1\'e bırakırsan iki kişiyi aynı anda tutamazlar.',
    offense: { O1: P(7.5, 9.6), O2: P(12.6, 12.8), O3: P(2.4, 9.0), O4: P(5.0, 12.8), O5: P(9.8, 13.2) },
    ball: 'O1', target: P(13.4, 3.0), radius: 1.6,
  },
  {
    id: 'cizgi-arkasi', position: 2, team: 'offense', title: 'Şuta hazır ol',
    text: 'Top öbür tarafta. Sen şutörsün ve üçlük atmaya hazır olmak istiyorsun. Nerede durursun?',
    explanation: 'Ayakların üçlük çizgisinin arkasında, kanatta dur. Çizginin içinde durursan hem sayı azalır hem saha daralır.',
    offense: { O2: P(11.0, 4.8), O1: S.lSlot }, ball: 'O3', target: P(13.0, 6.6),
  },
  {
    id: 'd2-pas-yolu', position: 2, team: 'defense', title: 'Pas yolunu kapat',
    text: 'Top tepede 1\'de, senin adamın sağ kanatta. Nerede durursun?',
    explanation: 'Adamın bir pas uzakta: onunla top arasında, pas yoluna elini koy. Biraz da potaya doğru dur ki arkadan kaçmasın.',
    offense: { O1: P(9.0, 8.8) }, ball: 'O1', start: P(13.8, 9.6),
  },
  {
    id: 'd2-boyali-alan', position: 2, team: 'defense', title: 'İki pas uzakta',
    text: 'Top sol kanatta 3\'te. Senin adamın sağ köşede. Nerede durursun?',
    explanation: 'Adamın iki pas uzakta: yardım tarafına, sahanın ortasına gel. Top potaya sürülürse ilk sen yardım edersin.',
    offense: { O2: S.rCorner, O1: S.lSlot, O5: S.lBlock }, ball: 'O3', start: P(13.6, 2.2),
  },

  // ——— 3: Kanat ———
  {
    id: 'dip-cizgi', position: 3, team: 'offense', title: 'Dip çizgiden sür',
    text: 'Topu kanatta aldın. Savunman ortayı kapattı, dip çizgi tarafı boş. Nereye sürersin?',
    explanation: 'Dip çizgi açıksa oradan potaya sür. Arkada tek savunmacı var, turnikeyi atarsın.',
    ball: 'O3', target: P(5.6, 1.3),
  },
  {
    id: 'zayif-ribaund', position: 3, team: 'offense', title: 'Ribaunda gir',
    text: '2 sağ kanattan şut attı. Sen sol kanattasın. Ribaund için nereye gidersin?',
    explanation: 'Kaçan şutların çoğu öbür tarafa düşer. Potanın senin tarafındaki önüne gir.',
    ball: P(7.6, 2.0), target: P(5.8, 2.6),
  },
  {
    id: 'kesip-cik', position: 3, team: 'offense', title: 'Kat ettin, pas gelmedi',
    text: 'Potaya kat ettin ama pas gelmedi, boyalı alandasın. Nereye çıkarsın?',
    explanation: 'Boyalı alanda bekleme (3 saniye!). Boş köşeye çık ki saha geniş kalsın.',
    offense: { O1: S.rSlot, O3: P(6.4, 2.8), O4: S.lWing }, ball: 'O1', target: S.lCorner,
  },
  {
    id: 'kanatta-yer', position: 3, team: 'offense', title: 'Yerini al',
    text: 'Hücum başlıyor, 1 topu getiriyor. Sen kanat oyuncususun. Nerede durursun?',
    explanation: 'Kanatçı yan çizgiye yakın, üçlük çizgisinin dışında durur. Böylece saha genişler, içeri sürmek kolaylaşır.',
    offense: { O1: P(7.5, 11.0), O3: P(4.8, 11.6) }, ball: 'O1', target: S.lWing,
  },
  {
    id: 'd3-pas-yolu', position: 3, team: 'defense', title: 'Kanadı kapat',
    text: 'Top 1\'de, tepenin solunda. Senin adamın sol kanatta. Nerede durursun?',
    explanation: 'Adamın bir pas uzakta: pas yolunda, adamına yakın dur. Top ona kolay gelmesin.',
    offense: { O1: P(6.0, 8.8) }, ball: 'O1', start: P(1.0, 10.0),
  },
  {
    id: 'd3-orta', position: 3, team: 'defense', title: 'Ortada yardım',
    text: 'Top sağ köşede. Senin adamın sol kanatta, top ondan çok uzakta. Nerede durursun?',
    explanation: 'Top çok uzaktaysa ortaya, pota çizgisine kadar gel. Topu da adamını da görürsün, sürüşe yardım edersin.',
    offense: { O2: S.rCorner, O1: S.rSlot }, ball: 'O2', start: P(1.4, 7.2),
  },

  // ——— 4: Uzun forvet ———
  {
    id: 'perde-kur', position: 4, team: 'offense', title: 'Perde kur',
    text: '1 tepede topla bekliyor. Onun savunmacısına perde yap! Nereye gidersin?',
    explanation: 'Perdeyi 1\'in savunmacısının yanına, gövdeni dik tutarak kur. 1 perdenin yanından sürer.',
    offense: { O4: S.lWing, O3: S.lCorner }, ball: 'O1', target: P(6.4, 8.0), showDefense: true,
  },
  {
    id: 'perde-acil', position: 4, team: 'offense', title: 'Perdeden sonra açıl',
    text: 'Perde yaptın, 1 sağa sürdü. Senin savunman 1\'e baktı. Nereye gidersin?',
    explanation: 'Perdeden sonra geri açıl (pop). 1 seni boşta görür, orta mesafeden şut atarsın.',
    offense: { O1: P(10.0, 7.6), O4: P(6.6, 8.2), O3: S.lCorner }, ball: 'O1', target: P(4.2, 8.0), radius: 1.4,
  },
  {
    id: 'dirsege-cik', position: 4, team: 'offense', title: 'Arkadaşına yardım et',
    text: '3 kanatta sıkıştı, pas atacak kimse yok. Sen sol bloktasın. Nereye çıkarsın?',
    explanation: 'Dirseğe (serbest atış çizgisinin köşesine) çık ve elini göster. 3\'e güvenli bir pas yolu açarsın.',
    offense: { O4: S.lBlock, O1: S.rSlot }, ball: 'O3', target: S.lElbow,
  },
  {
    id: 'iz-suren', position: 4, team: 'offense', title: 'Geriden gel',
    text: 'Hızlı hücumda geride kaldın. 1 topu sağ kanata getirdi. Nereye gelirsin?',
    explanation: 'Geriden gelen uzun tepeye gelir. Topu ters tarafa çevirmek için hazırdır ya da şut atar.',
    offense: { O1: P(12.6, 5.6), O2: S.rCorner, O3: S.lCorner, O4: P(7.5, 13.4), O5: S.rBlock }, ball: 'O1', target: P(7.5, 8.6), radius: 1.5,
  },
  {
    id: 'd4-pivot-yan', position: 4, team: 'defense', title: 'Pivotu yandan tut',
    text: 'Top sol köşede. Senin adamın sol blokta, topu istiyor. Nerede durursun?',
    explanation: 'Top köşedeyken pivotun önüne, top tarafına geç. Kolunu pas yoluna koy.',
    offense: { O4: S.lBlock, O3: S.lCorner, O5: S.rElbow }, ball: 'O3', start: P(3.0, 4.6),
  },
  {
    id: 'd4-yardim', position: 4, team: 'defense', title: 'Yardıma hazır',
    text: 'Top sağ kanatta 2\'de. Senin adamın sol köşede. Nerede durursun?',
    explanation: 'Adamın iki pas uzakta: potaya yakın, sahanın ortasına gel. 2 içeri sürerse önüne çıkarsın.',
    ball: 'O2', start: P(0.6, 3.6),
  },

  // ——— 5: Pivot ———
  {
    id: 'blokta-iste', position: 5, team: 'offense', title: 'Topu iste',
    text: 'Top sağ kanatta 2\'de. Sen pivotsun. Topu almak için nerede durursun?',
    explanation: 'Top kanattayken aynı taraftaki blokta dur. Sırtın potaya dönük, elini göster.',
    offense: { O5: P(8.2, 5.0) }, ball: 'O2', target: S.rBlock,
  },
  {
    id: 'topu-takip', position: 5, team: 'offense', title: 'Topu takip et',
    text: 'Top sol kanata, 3\'e geçti. Sen sağ bloktasın. Nereye gidersin?',
    explanation: 'Top öbür tarafa geçince sen de pota altından o tarafın blokuna geç. Pivot topu takip eder.',
    ball: 'O3', target: S.lBlock,
  },
  {
    id: 'perde-don', position: 5, team: 'offense', title: 'Perdele ve dön',
    text: '1\'e perde yaptın, 1 sağa sürdü. İki savunmacı da 1\'e baktı. Nereye gidersin?',
    explanation: 'Perdeden sonra potaya dön. Savunmacılar 1\'e bakarken sen boş kalırsın.',
    offense: { O1: P(10.2, 7.4), O5: P(6.6, 8.2) }, ball: 'O1', target: P(7.8, 3.0), radius: 1.4,
  },
  {
    id: 'potaya-kos', position: 5, team: 'offense', title: 'Potaya koş',
    text: 'Hızlı hücum! 1 topu sürüyor, kanatlar dolu. Sen pivot olarak nereye koşarsın?',
    explanation: 'Pivot düz çizgide potaya koşar. Savunmayı geriye çeker, kolay sayı fırsatı doğar.',
    offense: { O1: P(8.0, 9.4), O2: P(13.0, 5.4), O3: P(2.0, 5.4), O4: P(7.0, 12.6), O5: P(7.6, 13.4) },
    ball: 'O1', target: P(7.5, 2.8), radius: 1.5,
  },
  {
    id: 'd5-arkasi', position: 5, team: 'defense', title: 'Pivotu tut',
    text: 'Top sağ kanatta 2\'de. Senin adamın sağ blokta. Nerede durursun?',
    explanation: 'Top yukarıdayken pivotun arkasında, pota tarafında dur. Ona bir elinle dokun ki nereye döndüğünü hisset.',
    ball: 'O2', start: P(10.6, 6.0),
  },
  {
    id: 'd5-yardim', position: 5, team: 'defense', title: 'Potayı koru',
    text: 'Top sol kanatta 3\'te. Senin adamın sağ dirsekte. Nerede durursun?',
    explanation: 'Adamın yardım tarafında: boyalı alana gir. Potayı koru, top içeri gelirse önüne çık.',
    offense: { O5: S.rElbow, O4: S.lCorner, O2: S.rCorner, O1: S.lSlot }, ball: 'O3', start: P(11.6, 7.2),
  },
];

export type Situation = {
  id: string;
  position: Position;
  team: 'offense' | 'defense';
  title: LocalizedText;
  text: LocalizedText;
  explanation: LocalizedText;
  /** Sorunun ekranda gösterilen hali: soru sorulan oyuncu başlangıç yerinde. */
  players: PlayerPositions;
  ball: OffenseId | Point;
  mover: 'O1' | 'O2' | 'O3' | 'O4' | 'O5' | 'D1' | 'D2' | 'D3' | 'D4' | 'D5';
  start: Point;
  target: Point;
  radius: number;
  role?: DefenderRole;
};

export function buildSituation(d: SituationDef): Situation {
  const offense = { ...BASE_FORMATION, ...d.offense } as Record<OffenseId, Point>;
  const players: PlayerPositions = { ...offense };
  const radius = d.radius ?? 1.2;
  if (d.team === 'defense') {
    if (typeof d.ball !== 'string') throw new Error(`${d.id}: savunma durumunda top bir hücumcuda olmalı`);
    const placed = placeManToMan({ offense, ball: d.ball });
    for (const id of DEFENSE_IDS) players[id] = placed[id].pos;
    const mover = defenseIdOf(d.position);
    if (!d.start) throw new Error(`${d.id}: savunma durumunda başlangıç yeri gerekli`);
    players[mover] = d.start;
    return { ...pick(d), players, mover, start: d.start, target: placed[mover].pos, radius, role: placed[mover].role };
  }
  const mover = offenseIdOf(d.position);
  const start = d.start ?? offense[mover];
  players[mover] = start;
  if (d.showDefense && typeof d.ball === 'string') {
    const placed = placeManToMan({ offense: { ...offense, [mover]: start }, ball: d.ball });
    for (const id of DEFENSE_IDS) players[id] = placed[id].pos;
  }
  if (!d.target) throw new Error(`${d.id}: hücum durumunda hedef gerekli`);
  return { ...pick(d), players, mover, start, target: d.target, radius };
}

/** Durum metinleri burada Türkçe yazılır; İngilizceleri i18n/situations.en.json'da (anahtar: Türkçe metin). */
const SIT_EN = SITUATIONS_EN as Record<string, string>;
export const sitText = (tr: string): LocalizedText => (SIT_EN[tr] ? { tr, en: SIT_EN[tr] } : tr);
const pick = (d: SituationDef) => ({ id: d.id, position: d.position, team: d.team, title: sitText(d.title), text: sitText(d.text), explanation: sitText(d.explanation), ball: d.ball });

export const SITUATIONS: Situation[] = SITUATION_DEFS.map(buildSituation);
