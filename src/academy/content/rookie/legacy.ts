import raw from '../../../learn/path.json';
import { pathSchema, type Lesson as OldLesson } from '../../../learn/schema';
import type { Block, CategoryId, Lesson, SkillTag, Tx } from '../../types';
import { LEGACY_EN } from './legacyEn';

/**
 * Eski öğrenme yolunun 17 dersi akademiye taşınır. Kimlikler AYNEN korunur: cihazlarda ve
 * aile eşitlemesinde progress[profil][dersId] kayıtları bu kimliklerle durur.
 * Metinler path.json'dan gelir (tek kaynak), İngilizceleri legacyEn.ts'tedir.
 */
type Meta = {
  unit: string;
  /** Bu dersin ünitede hangi dersten sonra geleceği (yoksa ünite başı). */
  after?: string;
  cat: CategoryId;
  title: Tx;
  goal: Tx;
  recap: Tx;
  diff: 1 | 2 | 3;
  tags: SkillTag[];
  src?: string[];
  /** Ek bloklar (senaryo, kural motoru soruları…). */
  extra?: Block[];
};

const T = (tr: string, en: string): Tx => ({ tr, en });

const META: Record<string, Meta> = {
  bosluk: { unit: 'r3', after: 'r-gor-gorun', cat: 'offball', diff: 1, tags: ['spacing'], title: T('Boşluk: topa yığılma', 'Spacing: don\'t crowd the ball'), goal: T('Topa yığılmak yerine arkadaşlarından uzak bir dış noktaya gider.', 'Goes to an outside spot away from teammates instead of crowding the ball.'), recap: T('Yığılma, yayıl: bir savunmacı iki kişiyi tutamaz.', 'Don\'t crowd, spread out: one defender can\'t guard two.'), extra: [{ t: 'scenario', id: 'bosluk' }] },
  'kanada-giris': { unit: 'r3', after: 'r-kose-kanat', cat: 'offball', diff: 1, tags: ['cutting', 'offball'], title: T('Kanada giriş pası: V kat', 'Wing entry: the V-cut'), goal: T('Savunmacı pas yolundayken V kat ile kanatta boşa çıkar.', 'Gets open on the wing with a V-cut when the defender is in the lane.'), recap: T('İçeri yavaş, dışarı hızlı: V kat.', 'Slow in, fast out: the V-cut.') },
  'top-getirme': { unit: 'r2', cat: 'offense', diff: 1, tags: ['dribble', 'transition', 'positions'], title: T('Topu sahaya getirme', 'Bringing the ball up'), goal: T('Topu boş taraftan getirir; topsuzken önden koşup yerini alır.', 'Brings the ball up the open side; without it, runs ahead to a spot.'), recap: T('Boş taraftan, baş yukarıda; arkadaşlar önden.', 'Up the open side, head up; teammates run ahead.'), extra: [{ t: 'scenario', id: 'topu-koru' }] },
  'ters-taraf': { unit: 'r4', after: 'r-dis-el', cat: 'passing', diff: 3, tags: ['passTarget', 'reading'], title: T('Topu ters tarafa çevir', 'Swing the ball to the other side'), goal: T('Savunma bir tarafa yığılınca topu hızla öbür tarafa çevirir.', 'Swings the ball quickly to the other side when the defense shifts.'), recap: T('Savunma kaydı mı? Topu çevir.', 'Defense shifted? Swing it.') },
  'sur-ve-ver': { unit: 'r4', after: 'r-pivota-pas', cat: 'passing', diff: 2, tags: ['passTarget', 'dribble'], title: T('Sür ve boştakine ver', 'Drive and dish to the open player'), goal: T('Sürüşte yardım gelince yardımcının bıraktığı arkadaşa pas verir.', 'On a drive, passes to the player the helper left.'), recap: T('Seni durdurmaya gelenin adamı boştur.', 'Whoever comes to stop you left someone open.') },
  'pas-ver-doldur': { unit: 'r5', after: 'r-ver-kac', cat: 'offball', diff: 1, tags: ['afterPass', 'spacing'], title: T('Pas ver, kat et, boşluğu doldur', 'Pass, cut, fill'), goal: T('Pastan sonra kat eder; arkadaşı kat edince boş yeri doldurur.', 'Cuts after passing; fills the empty spot when a teammate cuts.'), recap: T('Pas veren kat eder, en yakın oyuncu doldurur.', 'The passer cuts, the nearest player fills.') },
  'temel-durus': { unit: 'r7', after: 'r-adamini-bil', cat: 'defense', diff: 1, tags: ['manDefense', 'onball'], title: T('Temel duruş: top, adam, pota', 'Basic position: ball, player, basket'), goal: T('Savunmada adamıyla pota arasında durur.', 'Stays between their player and the basket on defense.'), recap: T('Önce pota, sonra adam.', 'Basket first, then your player.'), src: ['man-to-man'] },
  'top-yardim-tarafi': { unit: 'r7', after: 'r-pas-yolunu-kapat', cat: 'defense', diff: 2, tags: ['help', 'manDefense'], title: T('Top tarafı ve yardım tarafı', 'Ball side and help side'), goal: T('Adamı top tarafındaysa pas yolunu kapatır, yardım tarafındaysa ortaya kayar.', 'Denies on the ball side and sags to the middle on the help side.'), recap: T('Bir pas uzak: kapat. İki pas uzak: ortaya kay.', 'One pass away: deny. Two passes away: sag to the middle.'), src: ['man-to-man'], extra: [{ t: 'scenario', id: 'yardim-tarafi' }] },
  'yardim-ve-don': { unit: 'r7', after: 'r-closeout', cat: 'defense', diff: 2, tags: ['help'], title: T('Yardım et ve adamına dön', 'Help and recover'), goal: T('Arkadaşı geçilince yardım eder, top adamına gidince geri döner.', 'Helps when a teammate is beaten and recovers when the ball goes to their player.'), recap: T('Yardım et, sonra dön.', 'Help, then recover.'), src: ['man-to-man'] },
  'ribaund-kapatma': { unit: 'r7', cat: 'defense', diff: 1, tags: ['rebound'], title: T('Ribaund kapatma', 'Boxing out'), goal: T('Şut atılınca önce adamını bulup kapatır, sonra topa gider.', 'When a shot goes up, finds and boxes out their player, then goes for the ball.'), recap: T('Bul, kapat, al.', 'Find, box out, grab.'), extra: [{ t: 'scenario', id: 'kutu-ribaund' }] },
  'uc-koridor': { unit: 'r8', after: 'r-ilk-pas', cat: 'transition', diff: 2, tags: ['transition', 'spacing'], title: T('Üç koridor', 'Three lanes'), goal: T('Hızlı hücumda kendi koridorunda geniş koşar.', 'Runs wide in their own lane on a fast break.'), recap: T('Ortada top, kenarlarda kanatlar.', 'Ball in the middle, wings on the sides.') },
  'ikiye-bir': { unit: 'r8', after: 'uc-koridor', cat: 'transition', diff: 2, tags: ['transition', 'reading'], title: T('2\'ye 1', 'Two on one'), goal: T('2\'ye 1 hücumda savunmacı gelirse pas, gelmezse turnike seçer.', 'In a 2-on-1, passes if the defender commits and lays it up if not.'), recap: T('Gelirse pas, gelmezse turnike.', 'Defender comes: pass. Doesn\'t: layup.'), extra: [{ t: 'scenario', id: 'iki-bir' }] },
  'uce-iki': { unit: 'r8', after: 'ikiye-bir', cat: 'transition', diff: 3, tags: ['transition', 'passTarget'], title: T('3\'e 2', 'Three on two'), goal: T('3\'e 2 hücumda topu boş adama bulana kadar paslaşır.', 'In a 3-on-2, keeps passing until the open player has the ball.'), recap: T('Biri hep boş: onu bul.', 'Someone is always open: find them.') },
  'top-cikarma': { unit: 'r9', cat: 'inbound', diff: 1, tags: ['inbound'], title: T('Sayı yedikten sonra top çıkarma', 'Inbounding after the other team scores'), goal: T('Sayıdan sonra topu dip çizginin dışından güvenle oyuna sokar.', 'Inbounds safely from behind the baseline after a basket.'), recap: T('Dip çizginin dışı, kısa pas, topun tarafına gel.', 'Behind the baseline, short pass, come to the ball side.'), src: ['fiba-rules', 'app-team'] },
  'pres-kirma': { unit: 'r9', after: 'r-kenardan-senaryo', cat: 'inbound', diff: 3, tags: ['press', 'inbound'], title: T('Pres kırma: ortaya gel', 'Beating the press: come to the middle'), goal: T('Pres karşısında topa gelir; kapalıysa uzaklaşıp yeniden gelir ya da ortaya çıkar.', 'Against a press, comes to the ball; if covered, moves away and back or flashes to the middle.'), recap: T('Topa gel, kapalıysan uzaklaş ve yeniden gel; orta boş.', 'Come to the ball; if covered, go away and come back; the middle is open.') },
  'serbest-atis-biz': { unit: 'r9', after: 'r-bes-saniye', cat: 'inbound', diff: 1, tags: ['rules', 'rebound'], title: T('Serbest atış: biz atarken', 'Free throws: when we shoot'), goal: T('Biz serbest atış atarken kendi yerini ve içeri girme anını bilir.', 'Knows their spot and when to step in on our free throws.'), recap: T('İkinci yer bizim; top elden çıkınca gir.', 'Second spot is ours; step in on the release.'), src: ['fiba-rules'] },
  'serbest-atis-rakip': { unit: 'r9', after: 'serbest-atis-biz', cat: 'inbound', diff: 1, tags: ['rebound', 'rules'], title: T('Serbest atış: rakip atarken', 'Free throws: when they shoot'), goal: T('Rakip serbest atış atarken birinci yerde rakibini kapatır.', 'Boxes out from the first spot on the opponent\'s free throws.'), recap: T('Birinci yer bizim: kapat, al.', 'First spot is ours: box out and grab it.'), src: ['fiba-rules'] },
};

const OLD: OldLesson[] = pathSchema.parse(raw).flatMap((u) => u.lessons);

/** Eksik çeviri test tarafından yakalanır; burada boş bırakılır. */
const en = (tr: unknown): Tx => {
  const s = typeof tr === 'string' ? tr : String((tr as Record<string, string>).tr ?? '');
  return { tr: s, en: LEGACY_EN[s] ?? '' };
};

export type LegacyLesson = Lesson & { after?: string };

export const LEGACY_LESSONS: LegacyLesson[] = OLD.map((o): LegacyLesson => {
  const m = META[o.id];
  if (!m) throw new Error('eski ders için akademi bilgisi yok: ' + o.id);
  const blocks: Block[] = [
    { t: 'learn', text: en(o.why) },
    { t: 'watch', play: o.play },
  ];
  if (o.practice?.kind === 'guided') blocks.push({ t: 'guided', id: o.practice.id });
  if (o.practice?.kind === 'place') for (const s of o.practice.steps.slice(0, o.practice.count)) blocks.push({ t: 'place', from: { play: o.play, step: s } });
  o.decisions.forEach((d, i) => {
    const correct = d.options.find((x) => x.correct)!;
    const why = en(d.why);
    const better = en(correct.text);
    blocks.push({
      t: 'choice',
      q: en(d.question),
      scene: { play: d.play, step: d.step },
      you: d.you,
      options: d.options.map((x) =>
        x.correct
          ? { text: en(x.text), ok: true as const, why }
          : { text: en(x.text), why: { tr: `Daha iyisi: ${better.tr.toLocaleLowerCase('tr')}. ${why.tr}`, en: `Better: ${better.en.toLowerCase()}. ${why.en}` } },
      ),
      ...(i === o.decisions.length - 1 ? { assess: true as const } : {}),
    });
  });
  blocks.push(...(m.extra ?? []));
  return {
    id: o.id, academy: 'rookie', unit: m.unit, cat: m.cat, title: m.title, goal: m.goal, diff: m.diff, min: 5, tags: m.tags,
    plays: [o.play], blocks, recap: m.recap, v: 2, src: m.src ?? ['app-team'], review: 'internal', after: m.after,
    ...(o.id.startsWith('serbest-atis-') ? { ruleArticles: '44.2.3–44.2.6' } : {}),
    ...(o.videos.length ? { videos: o.videos } : {}),
  };
});
