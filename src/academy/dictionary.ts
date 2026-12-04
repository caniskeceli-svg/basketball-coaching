import tr from '../i18n/tr.json';
import en from '../i18n/en.json';
import type { ContentRef } from './progress';
import type { Tx } from './types';
import { tx as T } from './content/kit';

export type DictionaryEntry = { id: string; name: Tx; definition: Tx; example?: Tx; aliases?: string[]; links?: ContentRef[] };
const entry = (id: string, name: Tx, definition: Tx, example: Tx, links: ContentRef[], aliases?: string[]): DictionaryEntry =>
  ({ id, name, definition, example, aliases, links });
const legacyLinks: Record<string, ContentRef[]> = {
  bosluk: ['play:bosluk'], verKac: ['play:ver-kac'], arkaKapi: ['play:arka-kapi'], hizliHucum: ['play:uc-koridor'],
  yardimEtDon: ['play:yardim-ve-don'], ribaundKapatma: ['play:ribaund-kapatma', 'lesson:pro-yardim-ribaund-gorev'],
  perdeleDon: ['play:yan-pnr', 'lesson:elite-pnr-agac-yukseklik'], pasYolu: ['play:pas-zamanlama', 'lesson:pro-topu-ters-yola'],
  topTarafi: ['play:top-tarafi-yardim-tarafi'], pres: ['play:pro-press-middle', 'lesson:pro-turnuva-talimat'],
};

const legacy = Object.entries(tr.glossary.items).map(([id, item]): DictionaryEntry => {
  const localized = en.glossary.items[id as keyof typeof en.glossary.items];
  return { id, name: T(item.term, localized.term), definition: T(item.def, localized.def), links: legacyLinks[id] };
});

export const DICTIONARY = [...legacy,
  entry('closeout', T('Closeout · kapanış', 'Closeout'),
    T('Savunmacının pası alan oyuncuya mesafeyi hızla kapatıp son adımlarda dengelenmesi.', 'A defender closes to the catch quickly, then shortens their steps to stay balanced.'),
    T('Kanat topu alırken koş, şut fintinde havaya sıçramadan kısa adımlarla dur.', 'Close on the catch and stay down through the shot fake.'), ['play:closeout', 'lesson:pro-closeout-sutore'], ['closeout', 'kapanış']),
  entry('dho', T('DHO · elden teslim', 'DHO · dribble handoff'),
    T('Top süren oyuncu topu yakından geçen arkadaşına teslim eder ve yasal yerleşimiyle yol açar.', 'A dribbler hands the ball to a nearby teammate and can set a legal screen in place.'),
    T('O2 omza yakın geçip teslimi alır, yardım dipteyse köşeye bakar.', 'O2 takes the handoff tightly and looks to the corner if low help steps up.'), ['play:pro-dho-turn', 'lesson:pro-dho-yuvarlak'], ['DHO', 'elden teslim', 'handoff']),
  entry('horns', T('Horns', 'Horns'),
    T('İki oyuncu dirseklerde, iki oyuncu genelde köşelerde ve top tepede başlayan diziliş.', 'A starting alignment with two elbows, usually two corners and the ball up top.'),
    T('İlk dirseği gösterip savunma yüklenince ikinci açıya geç.', 'Show one elbow, then take the second angle when the defense loads.'), ['play:pro-horns-twist', 'lesson:pro-horns-tercih']),
  entry('princeton', T('Princeton hücumu', 'Princeton offense'),
    T('Yüksek post bağlantısı, arka kat ve farklı toplu ya da topsuz okumalar üzerinden akan hücum.', 'A family of offense built around a high-post distributor, back cuts and reads.'),
    T('Kanat önden reddedilirse dirsekteki pasör onu arka katta arar.', 'On wing denial, the elbow hub looks for the back cut.'), ['play:pro-princeton-chin', 'lesson:pro-princeton-ters-arka'], ['Princeton']),
  entry('triangle', T('Triangle · üçgen hücumu', 'Triangle offense'),
    T('Yan tarafta kanat, köşe ve postun üç farklı pas açısı verdiği hücum yapısı.', 'A sideline structure in which wing, corner and post form three passing angles.'),
    T('Kanat postu göremiyorsa köşeden ikinci giriş açısı kurulur.', 'Relay through the corner if the post is denied from the wing.'), ['play:pro-triangle-post', 'lesson:pro-triangle-alan'], ['Triangle', 'üçgen hücumu']),
  entry('flex', T('Flex', 'Flex'),
    T('Dip kesiş ve ardındaki perdeciye perde hareketini tekrar kullanabilen hücum ailesi.', 'An offense using a baseline cut followed by a screen for the first screener.'),
    T('Alçak kesici geçince ilk perdeci ikinci perdeyle üstte görünür.', 'Once the low cutter clears, the first screener lifts off the second screen.'), ['play:pro-flex-counter', 'lesson:pro-flex-alt-perde']),
  entry('motion', T('Motion · hareket hücumu', 'Motion offense'),
    T('Sabit erişim sırası yerine boş alan, kat, perde ve doldurma kurallarından akan hücum.', 'An offense flowing through spacing, cuts, screens and fills, guided by reads.'),
    T('Kanat kat ettiyse komşusu onun boşalttığı pas açısına gelir.', 'When the wing cuts, the next player fills the vacated passing angle.'), ['play:motion-basit', 'lesson:pro-motion-denial'], ['Motion', 'hareket hücumu']),
  entry('4out', T('4-out 1-in · dört dış bir iç', '4-out, 1-in'),
    T('Dört dış oyuncu pas açılarını, bir iç oyuncu post ve çember tehdidini korur.', 'Four perimeter players provide passing angles while one inside player threatens the rim and post.'),
    T('Top posta girerken köşe dolu kalır ve ters slot emniyet için yükselir.', 'The corner stays deep and the weak slot lifts on a post entry.'), ['play:4out-1in', 'lesson:pro-dort-dis-zayif-yukari'], ['4-out', 'dört dış']),
  entry('5out', T('5-out · beş dış', '5-out'),
    T('Beş başlangıç noktasının dışarıda olduğu, kesiş ve sürüş için boyayı açan diziliş.', 'An alignment with five perimeter starting spots and a paint lane open for cuts and drives.'),
    T('Dip sürüşünde yukarıdaki takım arkadaşı emniyet noktasını doldurur.', 'A teammate fills behind a baseline drive to give a safe outlet.'), ['play:5out', 'lesson:pro-bes-dis-kose-doldur'], ['5-out', 'beş dış']),
  entry('spain', T('Spain Pick and Roll', 'Spain pick and roll'),
    T('Top perdesinin ardından üçüncü hücumcunun devrilenin savunmacısına arka perde kurması.', 'A third attacker back screens the roller’s defender after the ball screen.'),
    T('Yardım devrileni alınca arka perdeci boş tepeye açılır.', 'The back screener pops once help takes the roller.'), ['play:pro-spain-late', 'lesson:pro-spain-ikinci-rol'], ['Spain']),
  entry('double-drag', T('Double Drag', 'Double Drag'),
    T('Top sürene, sıkça erken hücumda ve arka arkaya kurulan iki perde.', 'Two consecutive ball screens, often set early in the possession.'),
    T('İlk perdeci çembere, ikincisi yayda açık pas açısına gidebilir.', 'One screener can roll and the other pop to a separate passing angle.'), ['play:pro-double-drag', 'lesson:pro-double-drag-yuk-aks'], ['drag perdesi']),
  entry('stagger', T('Stagger · ardışık topsuz perde', 'Stagger screen'),
    T('Bir kesici için iki farklı noktada ve farklı sırada kullanılan topsuz perdeler.', 'Two off-ball screens for a cutter, positioned at separate points in sequence.'),
    T('Takipçi arkadaysa kesici ikinci perdenin içine kıvrılabilir.', 'A trailing defender can leave the curl available on the second screen.'), ['play:pro-stagger-read', 'lesson:pro-stagger-iz'], ['Stagger']),
  entry('hammer', T('Hammer', 'Hammer'),
    T('Dip çizgideki sürüşle birlikte ters köşeye şutör çıkaran topsuz perde.', 'An off-ball screen freeing the far-corner shooter during a baseline drive.'),
    T('Sürücü dipte yardım çektiğinde köşe perdesinin zamanı gelir.', 'Set the far-side screen as the baseline drive draws help.'), ['play:pro-hammer', 'lesson:pro-hammer-dip-pas']),
  entry('floppy', T('Floppy', 'Floppy'),
    T('Dipteki şutöre sahanın iki yanındaki bir veya birden çok perdeden çıkış veren set.', 'A set giving a shooter low on the floor a choice of screened exits on either side.'),
    T('Savunmacı çift perdeyi önden kapatırsa oyuncu tekli çıkışı seçebilir.', 'If the defender top-locks the double side, the shooter may take the single.'), ['play:pro-floppy', 'lesson:pro-floppy-iki-cikis']),
  entry('drop', T('Drop · geride karşılama', 'Drop coverage'),
    T('Top perdesinde uzunun geriye yerleşip hem topu hem devrileni çember önünde görmesi.', 'The big stays below a ball screen, seeing the handler and roller in front.'),
    T('Şutörün kısa şutu çok açıksa drop başlangıcı biraz yükselir.', 'Start the drop higher to reduce an easy pull-up.'), ['play:drop', 'lesson:pro-drop-yukseklik'], ['drop']),
  entry('hedge', T('Hedge · çık ve dön', 'Hedge'),
    T('Perdeci savunmacısının top oyuncusunu geçici karşılayıp sonra devrilene dönmesi.', 'The screener defender temporarily shows against the ball before recovering to the roller.'),
    T('Top savunmacısı yeniden yetiştiğinde uzun kendi eşleşmesine döner.', 'The big releases back once the guard reconnects.'), ['play:hedge', 'lesson:pro-hedge-donus'], ['hedge']),
  entry('switch', T('Switch · değişim', 'Switch'),
    T('Perde sırasında iki savunmacının eşleşmelerini değişip iki tehdide yeni görev alması.', 'Two defenders exchange assignments around a screen.'),
    T('Uzun topu alınca kısa savunmacı devrileni takip eder.', 'The big takes the ball and the guard takes the roller.'), ['play:switch', 'lesson:pro-switch-ses'], ['switch']),
  entry('ice', T('ICE · kenarda ortayı reddet', 'ICE coverage'),
    T('Kenar top perdesinde orta sürüşü kapatıp topu alçakta hazır olan yardıma yönelten savunma.', 'Side ball-screen coverage that denies middle and sends the dribbler to baseline containment.'),
    T('D1 orta omzu alır, D5 dip koridorunda görünür.', 'D1 holds the middle shoulder and D5 meets the baseline.'), ['play:pro-ice-baseline', 'lesson:pro-ice-omuz'], ['ICE']),
  entry('blitz', T('Blitz · perdeye ikili baskı', 'Blitz'),
    T('Top perdesinde iki savunmacının topu erken ve birlikte sıkıştırması.', 'Two defenders aggressively jump the ball around the screen.'),
    T('Blitz arkasında kısa devrilme pasını üçüncü savunmacı karşılar.', 'A third defender accounts for the short roll behind the blitz.'), ['play:pro-blitz-pocket', 'lesson:pro-blitz-kisa-yuk'], ['blitz']),
  entry('trap', T('Trap · sıkıştırma', 'Trap'),
    T('İki savunmacının top sahibinin çıkışlarını ve pas açılarını birlikte daraltması.', 'Two defenders close a ball handler’s escape and passing angles together.'),
    T('Kenar çizgisi üçüncü engel gibi çalışırken savunmacılar uzanmadan arayı kapatır.', 'The sideline adds a boundary while defenders close the gap without reaching.'), ['play:pres-kenar', 'lesson:pro-trap-faul-eller'], ['trap', 'sıkıştırma']),
  entry('short-roll', T('Short roll · kısa devrilme', 'Short roll'),
    T('Perdecinin çembere kadar gitmeden pas için orta bölgede durması.', 'A screener stops short of the rim to catch between pressure and low help.'),
    T('Düşük savunmacı yukarı çıkar, kısa devrilen arkasındaki dunker’a verir.', 'The low defender steps up and the short roller hits the dunker behind.'), ['play:elite-short-roll-lob', 'lesson:elite-short-roll-dunker'], ['short roll', 'kısa devrilme']),
  entry('dunker', T('Dunker spot · alçak bitiriş noktası', 'Dunker spot'),
    T('Çemberin bir yanında, dip çizgiye yakın kısa pas ve bitiriş noktası.', 'A receiving and finishing spot low near the baseline, to either side of the rim.'),
    T('Düşük yardım yükselince dipteki oyuncu arkasında görünür kalır.', 'The low receiver shows behind a helper who steps up.'), ['play:elite-short-roll-lob', 'lesson:elite-dunker-surus-ters'], ['dunker']),
  entry('tag', T('Tag · devrilmeye kısa yardım', 'Tag the roller'),
    T('İkili oyunda üçüncü savunmacının devrilmeyi geçici karşılayıp kendi görevine dönmesi.', 'A third defender briefly takes away the roll before returning to their own assignment.'),
    T('Pas köşeye gidince köşe savunmacısı uçuş sırasında geri çıkar.', 'Recover to the corner during the flight of the kick-out.'), ['play:pro-spain-late', 'lesson:pro-roller-tag-etiket'], ['tag', 'roll etiketi']),
  entry('nail', T('Nail · serbest atış çizgisi ortası', 'Nail'),
    T('Serbest atış çizgisinin merkezinde, orta sürüşe kısa yardım için kullanılan konum.', 'The center of the free-throw line, a spot for showing help on a middle drive.'),
    T('Yardım bir adım gösterir; top savunmacısı toparlayınca kanada döner.', 'Show one step, then recover once the on-ball defender gets back.'), ['play:yardim-ve-don', 'lesson:pro-yardim-nail-adim'], ['nail']),
  entry('x-out', T('X-out · çapraz kapanış', 'X-out'),
    T('Ters tarafta iki savunmacının çapraz biçimde iki dış alıcıya görev paylaşması.', 'Two recovering defenders cross assignments to cover the weak-side perimeter targets.'),
    T('D3 köşeye inince çemberden çıkan D4 üst oyuncuyu alır.', 'D3 closes low while D4 recovers to the high receiver.'), ['play:elite-xout', 'lesson:elite-xout-sirasi'], ['x-out', 'çapraz kapanış']),
  entry('ghost', T('Ghost perde · temassız sahte perde', 'Ghost screen'),
    T('Perdecinin yaklaşıp gerçek temas kurmadan dış alana ayrılması.', 'A screener approaches and pops out without making contact.'),
    T('İki savunmacı topa bakıyorsa şutör yayda pas alır.', 'If both defenders follow the ball, the shooter receives on the arc.'), ['play:elite-ghost', 'lesson:elite-ghost-on-call'], ['ghost']),
  entry('veer', T('Veer · toptan topsuz perdeye', 'Veer screen'),
    T('Top perdesinden sonra perdecinin çembere inmek yerine topsuz bir şutöre perde kurması.', 'The ball screener turns into an off-ball screen instead of finishing the roll.'),
    T('D5 roll beklerken O5 köşedeki şutöre çıkış verir.', 'While D5 waits for the roll, O5 frees the corner shooter.'), ['play:elite-veer', 'lesson:elite-veer-latch'], ['veer']),
  entry('scram', T('Scram switch · post takası', 'Scram switch'),
    T('Posta girişten önce kısa savunmacının daha uygun bir eşleşmeyle içeriden çıkarılması.', 'A switch that replaces a small post defender before an entry.'),
    T('D5 içeri gider, D1 onun boşalttığı dış oyuncuyu alır.', 'D5 takes the post and D1 takes the vacated perimeter player.'), ['play:elite-scram', 'lesson:elite-scram-iki-acidan'], ['scram']),
  entry('peel', T('Peel switch · sürüşte görev takası', 'Peel switch'),
    T('Yardımcı sürücüyü alırken geçilen savunmacının yardımın bıraktığı hedefi devralması.', 'The helper takes the driver and the beaten defender takes the receiver left behind.'),
    T('D3 sürüşte kalınca D1 dönüp köşeyi kapatır.', 'D3 contains the drive and D1 peels to the corner.'), ['play:elite-peel', 'lesson:elite-peel-ayristir'], ['peel']),
  entry('top-lock', T('Top lock · üstten ret', 'Top lock'),
    T('Savunmacının kesicinin üst perde çıkışına önceden yerleşip dış hattı reddetmesi.', 'A defender sits above an off-ball screen to deny the expected high exit.'),
    T('Alçak yardım yoksa kesici onun arkasından potaya gider.', 'If low help is absent, the cutter goes behind the denial.'), ['play:pro-top-lock', 'lesson:pro-top-lock-arka'], ['top lock', 'üstten ret']),
  entry('ato', T('ATO · mola sonrası oyun', 'ATO · after-timeout play'),
    T('Moladan sonraki ilk top oyununda koçun belirlediği başlangıç hareketi ve karşılıkları.', 'A prepared action and its counters for the first possession after a timeout.'),
    T('İlk alıcı kapandığında çizgi atıcısı yüksek emniyeti arar.', 'The inbounder finds the high safety when the primary cut is denied.'), ['play:elite-after-timeout', 'lesson:elite-ato-kose-dummy'], ['ATO', 'mola sonrası oyun']),
  entry('second-side', T('Second side · ikinci taraf', 'Second side'),
    T('İlk hücum hareketi savunmayı bir yöne çekince topun yeni aksiyon için taşındığı karşı taraf.', 'The opposite side where the attack continues after the first action moves the defense.'),
    T('Yardım sağa geldiğinde topu sol dirseğe aktar ve teslimle yeni yön bul.', 'Swing to the left elbow for a handoff when help loads on the right.'), ['play:elite-second-side', 'lesson:elite-advantage-two-side'], ['ikinci taraf', 'second-side']),
  entry('efg', T('eFG% · etkili saha içi isabet', 'eFG% · effective field-goal percentage'),
    T('Üç sayılık isabetin ekstra puanını sayar: (isabet + 0,5 × isabetli üçlük) ÷ saha içi deneme.', 'Accounts for the extra point on made threes: (makes + 0.5 × made threes) ÷ attempts.'),
    T('10 denemede 4 isabet ve bunların 2’si üçlükse eFG% %50’dir.', 'Four makes including two threes on ten attempts yield 50%.'), ['lesson:elite-efg-iki-atili'], ['eFG%']),
  entry('ts', T('TS% · gerçek şut yüzdesi', 'TS% · true shooting percentage'),
    T('İkilik, üçlük ve serbest atışların ortak skorlama verimi. Yaygın payda 2 × (saha içi deneme + 0,44 × serbest atış denemesi).', 'Scoring efficiency including twos, threes and free throws. The usual denominator is 2 × (field-goal attempts + 0.44 × free-throw attempts).'),
    T('10 saha içi ve 5 serbest denemede 14 sayı yaklaşık %57 TS eder.', '14 points on 10 field-goal and 5 free-throw attempts yield about 57% TS.'), ['lesson:elite-ts-serbest-etiket'], ['TS%']),
  entry('rating', T('Hücum ve savunma verimi', 'Offensive and defensive rating'),
    T('Takımın 100 pozisyon başına attığı ve yediği sayıların iki ayrı ölçüsü.', 'Separate measures of points scored and allowed per 100 possessions.'),
    T('50 rakip pozisyonda 48 sayı vermek 100 pozisyona göre 96’dır.', 'Allowing 48 in 50 opponent possessions is 96 per 100.'), ['lesson:elite-ortg-possession', 'lesson:elite-drtg-yon'], ['hücum verimi', 'savunma verimi', 'offensive rating', 'defensive rating']),
  entry('pace', T('Tempo', 'Pace'),
    T('Seçilen dakikaya göre hesaplanan takım pozisyon hızı.', 'Possessions over a chosen time basis.'),
    T('40 dakikalık kıyasta 20 dakikada 36 pozisyon, 40 dakikada 72’ye denk gelir.', '36 possessions in 20 minutes projects to 72 on a 40-minute basis.'), ['lesson:elite-pace-kirkar']),
  entry('assist-turnover', T('Asist/top kaybı oranı', 'Assist-to-turnover ratio'),
    T('Asist sayısının top kaybına bölümü. Pas sorumluluğu ve toplam hacimle birlikte yorumlanır.', 'Assists divided by turnovers, interpreted alongside role and volume.'),
    T('6 asist / 2 kayıp ve 3 asist / 1 kayıp aynı oranı verir.', 'Six assists and two turnovers gives the same ratio as three and one.'), ['lesson:elite-ast-tov-rol']),
  entry('shot-map', T('Şut haritası', 'Shot map'),
    T('Şut denemelerinin saha üzerindeki yerini ve sonucunu gösteren görsel.', 'A court view of shot locations and outcomes.'),
    T('Köşeleri kıyaslarken yüzdelerle birlikte deneme ve savunma mesafesini de gör.', 'Compare volume and contest along with the percentage in each corner.'), ['lesson:elite-sut-haritasi-iki-sut']),
  entry('ppp', T('Pozisyon başına sayı · PPP', 'Points per possession · PPP'),
    T('Toplam sayının tamamlanan pozisyonlara bölümü. Hücum ribaundu genellikle aynı pozisyonu sürdürür.', 'Points divided by completed possessions. An offensive rebound usually continues the same possession.'),
    T('Üç hücumda beş sayı yaklaşık 1,67 PPP’dir.', 'Five points on three possessions is about 1.67 PPP.'), ['lesson:elite-ppp-ribaund-topkaybi'], ['PPP', 'pozisyon başına sayı', 'points per possession']),
];

export const findTerm = (id: string) => DICTIONARY.find((item) => item.id === id);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function makeTermMatcher(lang: 'tr' | 'en') {
  const needles = new Map<string, DictionaryEntry>();
  for (const item of DICTIONARY) {
    for (const name of [item.name[lang], ...(item.aliases ?? [])]) needles.set(name.toLocaleLowerCase(lang), item);
  }
  const alternatives = [...needles.keys()].sort((a, b) => b.length - a.length).map(escape).join('|');
  return { needles, pattern: new RegExp('(?<![\\p{L}\\p{N}])(' + alternatives + ')(?![\\p{L}\\p{N}])', 'gu') };
}

const matchers = { tr: makeTermMatcher('tr'), en: makeTermMatcher('en') };

export function termsIn(text: string, lang: 'tr' | 'en') {
  const { needles, pattern } = matchers[lang];
  const matches = text.toLocaleLowerCase(lang).matchAll(pattern);
  const seen = new Set<string>();
  return Array.from(matches).flatMap((match) => {
    const item = needles.get(match[0])!;
    if (seen.has(item.id)) return [];
    seen.add(item.id);
    return [{ item, start: match.index, end: match.index + match[0].length }];
  });
}
