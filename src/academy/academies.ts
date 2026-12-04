import { CATEGORY_IDS, type Academy, type AcademyId, type CategoryId, type Tx, type Unit } from './types';

const T = (tr: string, en: string): Tx => ({ tr, en });

/** Beş akademi. Yaşlar yalnızca önerilen başlangıçtır; hiçbir akademi kilitli değildir. */
export const ACADEMIES: Academy[] = [
  { id: 'rookie', title: T('Rookie Akademi', 'Rookie Academy'), ages: T('6–8 yaş', 'Ages 6–8'), color: '#f97316', target: 105, phase: '2A', focus: T('Top bende değilken ne yapmalıyım? Nerede durmalı, kime pas vermeli, kimi savunmalıyım?', 'What do I do without the ball? Where do I stand, who do I pass to, who do I guard?') },
  { id: 'rising', title: T('Rising Star Akademi', 'Rising Star Academy'), ages: T('9–10 yaş', 'Ages 9–10'), color: '#22c55e', target: 105, phase: '2B', focus: T('Doğru zamanda doğru yere: zamanlama, okuma ve iki kişilik oyunlar.', 'Right place, right time: timing, reading and two-player actions.') },
  { id: 'allstar', title: T('All-Star Akademi', 'All-Star Academy'), ages: T('11–12 yaş', '11–12'), color: '#3b82f6', target: 105, phase: '2B', focus: T('Takım arkadaşlarıyla koordineli hücum ve savunma: üç kişilik oyunlar, rotasyonlar.', 'Coordinated team offense and defense: three-player actions and rotations.') },
  { id: 'pro', title: T('Pro Akademi', 'Pro Academy'), ages: T('13–15 yaş', 'Ages 13–15'), color: '#a855f7', target: 105, phase: '2C', focus: T('Rakibin savunmasını okuyup ona göre boşluk ve avantaj yaratma.', 'Reading the opponent\'s defense and creating space and advantages against it.') },
  { id: 'elite', title: T('Elite Akademi', 'Elite Academy'), ages: T('16+ yaş', 'Ages 16+'), color: '#e11d48', target: 105, phase: '2C', focus: T('Savunma rotasyonlarını manipüle eden takım hücumu, maç planı ve oyun yönetimi.', 'Team offense that manipulates rotations, game plans and game management.') },
];

export const findAcademy = (id: string) => ACADEMIES.find((a) => a.id === id);

/** Kategori adları ve simgeleri. */
export const CATEGORIES: Record<CategoryId, { title: Tx; icon: string }> = {
  rules: { title: T('Kurallar ve saha', 'Rules and court'), icon: '📏' },
  skills: { title: T('Temel beceriler', 'Fundamentals'), icon: '🏀' },
  passing: { title: T('Pas ve karar', 'Passing and decisions'), icon: '🤝' },
  offball: { title: T('Topsuz oyun ve boş alan', 'Off-ball and space'), icon: '🏃' },
  offense: { title: T('Hücum', 'Offense'), icon: '🎯' },
  defense: { title: T('Savunma', 'Defense'), icon: '🛡️' },
  sets: { title: T('Set oyunları', 'Set plays'), icon: '📋' },
  inbound: { title: T('Top çıkarma ve baskı', 'Inbounds and pressure'), icon: '↩️' },
  transition: { title: T('Hızlı hücum ve geçiş', 'Fast break and transition'), icon: '⚡' },
  iq: { title: T('Basketbol zekâsı', 'Basketball IQ'), icon: '🧠' },
  physical: { title: T('Fiziksel gelişim', 'Physical development'), icon: '💪' },
  mental: { title: T('Mental gelişim ve takım', 'Mindset and teamwork'), icon: '💬' },
};

const PRO_QUESTIONS: Record<CategoryId, Tx> = {
  rules: T('Hangi sürenin veya temas kuralının geçerli olduğunu nasıl anlarım?', 'Which clock or contact rule applies?'),
  skills: T('Topu alırken bedenimi sonraki karara nasıl hazırlarım?', 'How do I prepare for the next decision on the catch?'),
  passing: T('İlk pencere kapanınca hangi pası görmeliyim?', 'What pass opens when the first window closes?'),
  offball: T('Perdeyi kullanırken savunmacının yolunu nasıl okurum?', 'How do I read the defender’s path around a screen?'),
  offense: T('Rakibin yer değiştirmesi hangi hücum seçeneğini açar?', 'Which option opens when a defender moves?'),
  defense: T('Topa iki kişi çıktığında arka taraf nasıl korunur?', 'Who covers behind pressure on the ball?'),
  sets: T('İlk hareket kapanınca set hangi ikinci hareketi sunar?', 'What is the counter when the first action is denied?'),
  inbound: T('İlk baskı çizgisini pasla nasıl aşarız?', 'How do we pass beyond the first line of pressure?'),
  transition: T('Hangi anda hızlanır, ne zaman düzen kurarız?', 'When do we push, and when do we organize?'),
  iq: T('Skor, saat ve rakibin eğilimi kararımı nasıl değiştirir?', 'How do margin, clock and opponent tendencies change my choice?'),
  physical: T('Hız ve dengeyi antrenmanda nasıl birlikte geliştiririm?', 'How can I practise pace and balance together?'),
  mental: T('Hata, düdük ya da moladan sonra takıma nasıl yardım ederim?', 'How can I help the team after a mistake, call or timeout?'),
};

const ELITE_QUESTIONS: Record<CategoryId, Tx> = {
  rules: T('Son pozisyonu süre ve yeniden başlama kuralları nasıl belirler?', 'How do clock and restart rules shape the last possession?'),
  skills: T('Hızlı oyunda ayaklarımı ve bakışımı nasıl hazırlamalıyım?', 'How do I prepare my feet and vision at game speed?'),
  passing: T('Yardımı hareket ettirip onun arkasına nasıl pas veririm?', 'How do I move help and pass behind it?'),
  offball: T('Topa dokunmadan takımın avantajını nasıl sürdürürüm?', 'How do I sustain the team’s advantage without a touch?'),
  offense: T('İlk eşleşme kapanınca avantajı ikinci tarafa nasıl taşırım?', 'How do I carry an edge to the second side after the first read closes?'),
  defense: T('Yardım sonrası eşleşmeleri nasıl yeniden paylaşırız?', 'How do we exchange matchups behind the first helper?'),
  sets: T('Erken değişime, reddetmeye ve yardıma karşı seti nasıl uyarlarım?', 'How can I adapt a set to an early switch, denial or help?'),
  inbound: T('Rakibin çizgi dışı planı değiştiğinde ikinci seçenek nerede?', 'Where is the second outlet when inbound coverage changes?'),
  transition: T('İlk koşu avantajını hangi yön ve tempoyla sürdürürüz?', 'Which angle and pace preserve the early edge?'),
  iq: T('Film ve sayılar maç içi kararı nasıl aydınlatır?', 'How can film and numbers inform an in-game read?'),
  physical: T('Hareket kalitemi ve toparlanmayı nasıl gözlemlerim?', 'How do I observe movement quality and recovery?'),
  mental: T('Ortak çağrı ve somut geri bildirim takım kararını nasıl geliştirir?', 'How do shared calls and specific feedback improve team decisions?'),
};

function advancedUnits(academy: 'pro' | 'elite', questions: Record<CategoryId, Tx>): Unit[] {
  return CATEGORY_IDS.map((cat) => ({
    ...CATEGORIES[cat], id: academy + '-' + cat, academy, question: questions[cat],
  }));
}

/** Rookie üniteleri: her ünite bir çocuk sorusuna cevap verir. */
export const UNITS: Unit[] = [
  { id: 'r1', academy: 'rookie', icon: '🗺️', title: T('Sahayı tanı', 'Know the court'), question: T('Sahada nerede durmalıyım?', 'Where should I stand on the court?') },
  { id: 'r2', academy: 'rookie', icon: '🏀', title: T('Top bende', 'I have the ball'), question: T('Topla ne yapabilirim?', 'What can I do with the ball?') },
  { id: 'r3', academy: 'rookie', icon: '👀', title: T('Top bende değilken', 'Without the ball'), question: T('Top bende değilken ne yapmalıyım?', 'What should I do without the ball?') },
  { id: 'r4', academy: 'rookie', icon: '🎯', title: T('Nereye pas?', 'Where to pass?'), question: T('Nereye pas vermeliyim?', 'Where should I pass?') },
  { id: 'r5', academy: 'rookie', icon: '↗️', title: T('Pas verdikten sonra', 'After the pass'), question: T('Pas verdikten sonra nereye gitmeliyim?', 'Where do I go after I pass?') },
  { id: 'r6', academy: 'rookie', icon: '🌌', title: T('Boş alanı bul', 'Find open space'), question: T('Nasıl boş alan bulabilirim?', 'How can I find open space?') },
  { id: 'r7', academy: 'rookie', icon: '🛡️', title: T('Kimi savunuyorum?', 'Who am I guarding?'), question: T('Kimi savunmalıyım?', 'Who should I guard?') },
  { id: 'r8', academy: 'rookie', icon: '⚡', title: T('Top el değiştirince', 'When the ball changes hands'), question: T('Top kaybedilince ne yapmalıyım?', 'What do I do after a turnover?') },
  { id: 'r9', academy: 'rookie', icon: '↩️', title: T('Top oyuna giriyor', 'Getting the ball in'), question: T('Top nasıl oyuna sokulur?', 'How is the ball put in play?') },
  { id: 'r10', academy: 'rookie', icon: '📋', title: T('Koçun taktiği', 'The coach\'s plays'), question: T('Koçun söylediği taktikleri nasıl uygularım?', 'How do I run the plays my coach calls?') },
  { id: 'r11', academy: 'rookie', icon: '💪', title: T('Beden ve takım', 'Body and team'), question: T('İyi bir takım arkadaşı ve sağlıklı bir sporcu nasıl olurum?', 'How do I become a good teammate and a healthy athlete?') },
  // Rising Star (9–10): bireysel bilgiden takım oyununa.
  { id: 'rs1', academy: 'rising', icon: '📏', title: T('Kurallar: ihlaller ve fauller', 'Rules: violations and fouls'), question: T('Hangi hareket kurala uygun, hangisi değil?', 'Which moves are legal and which are not?') },
  { id: 'rs2', academy: 'rising', icon: '🏀', title: T('İki elle top hâkimiyeti', 'Two-handed ball control'), question: T('Baskı altında topu nasıl korurum?', 'How do I protect the ball under pressure?') },
  { id: 'rs3', academy: 'rising', icon: '⏱️', title: T('Doğru zamanda kat etmek', 'Cutting at the right time'), question: T('Ne zaman, nereye kat etmeliyim?', 'When and where should I cut?') },
  { id: 'rs4', academy: 'rising', icon: '📐', title: T('Pas açıları ve kararlar', 'Passing angles and decisions'), question: T('Hangi pas güvenli, hangisi riskli?', 'Which pass is safe and which is risky?') },
  { id: 'rs5', academy: 'rising', icon: '🤜', title: T('İki ve üç kişilik oyun', 'Two- and three-player actions'), question: T('Arkadaşımla birlikte nasıl avantaj yaratırım?', 'How do I create an advantage with a teammate?') },
  { id: 'rs6', academy: 'rising', icon: '🔺', title: T('Top–sen–adam üçgeni', 'The ball–you–man triangle'), question: T('Topsuz oyuncuyu nasıl savunurum?', 'How do I guard a player without the ball?') },
  { id: 'rs7', academy: 'rising', icon: '🔄', title: T('Yardım ve dönüş', 'Help and recover'), question: T('Ne zaman yardım edip ne zaman dönerim?', 'When do I help and when do I recover?') },
  { id: 'rs8', academy: 'rising', icon: '⚡', title: T('Hızlı hücum ve geri dönüş', 'Fast break and getting back'), question: T('Koşu yollarını ve kararları nasıl okurum?', 'How do I read the lanes and the decisions?') },
  { id: 'rs9', academy: 'rising', icon: '↩️', title: T('Top çıkarma ve baskıdan kurtulma', 'Inbounds and beating pressure'), question: T('Baskı altında top nasıl güvenle oyuna girer?', 'How does the ball get in safely under pressure?') },
  { id: 'rs10', academy: 'rising', icon: '📋', title: T('Basit set oyunları', 'Simple set plays'), question: T('Takımın oyununda benim görevim ne?', 'What is my job in the team\'s play?') },
  { id: 'rs11', academy: 'rising', icon: '🧠', title: T('Oyunu okumak', 'Reading the game'), question: T('Topu almadan önce ne görmeliyim?', 'What should I see before I get the ball?') },
  // All-Star (11–12): takım sistemleri, perdeler, takım savunması ve oyun yönetimi.
  { id: 'as1', academy: 'allstar', icon: '⚖️', title: T('Kurallar ve sportmenlik', 'Rules and sportsmanship'), question: T('Hangi temas serbest, hangi davranış faul?', 'Which contact is legal and which behavior is a foul?') },
  { id: 'as2', academy: 'allstar', icon: '🔁', title: T('Top dolaşımı ve pas', 'Ball movement and passing'), question: T('Topu savunmadan hızlı nasıl dolaştırırız?', 'How do we move the ball faster than the defense?') },
  { id: 'as3', academy: 'allstar', icon: '🧩', title: T('Hücum dizilişleri', 'Offensive systems'), question: T('4-out, 5-out ve motion\'da yerim neresi?', 'Where is my spot in 4-out, 5-out and motion?') },
  { id: 'as4', academy: 'allstar', icon: '🧱', title: T('Topsuz perdeler', 'Off-ball screens'), question: T('Perdeyi nasıl kurar, nasıl kullanırım?', 'How do I set and use screens away from the ball?') },
  { id: 'as5', academy: 'allstar', icon: '🤝', title: T('Pick and roll ailesi', 'The pick-and-roll family'), question: T('Perdeden sonra hangi seçeneği seçerim?', 'Which option do I take after the screen?') },
  { id: 'as6', academy: 'allstar', icon: '🔄', title: T('Takım savunması ve rotasyon', 'Team defense and rotation'), question: T('Arkadaşım yardıma gidince kimi alırım?', 'When my teammate helps, whom do I take?') },
  { id: 'as7', academy: 'allstar', icon: '🛡️', title: T('Perde savunması', 'Defending screens'), question: T('Hedge, drop, switch: hangisi ne zaman?', 'Hedge, drop, switch: which one when?') },
  { id: 'as8', academy: 'allstar', icon: '🧊', title: T('Alan savunması ve pres', 'Zone defense and the press'), question: T('Alana ve prese karşı ne yaparız?', 'What do we do against zones and presses?') },
  { id: 'as9', academy: 'allstar', icon: '📥', title: T('Top oyuna sokma setleri', 'Inbound sets'), question: T('Çizgi dışından sayıya nasıl gideriz?', 'How do we score from out of bounds?') },
  { id: 'as10', academy: 'allstar', icon: '⚡', title: T('Geçiş oyunu', 'Transition play'), question: T('Geçişte ne zaman koşar, ne zaman dururuz?', 'When do we run and when do we pull up in transition?') },
  { id: 'as11', academy: 'allstar', icon: '⏱️', title: T('Oyun yönetimi', 'Game management'), question: T('Skor ve süreye göre nasıl oynarız?', 'How do we play by the score and the clock?') },
  { id: 'as12', academy: 'allstar', icon: '💪', title: T('Beden, zihin ve liderlik', 'Body, mind and leadership'), question: T('Hazır, sakin ve lider bir oyuncu nasıl olurum?', 'How do I become a ready, calm leader on the court?') },
  { id: 'as13', academy: 'allstar', icon: '🏀', title: T('Baskı altında temel beceriler', 'Fundamentals under pressure'), question: T('Savunma yaklaşınca dengemi, topu ve açıyı nasıl korurum?', 'How do I keep my balance, the ball, and my angles when pressure arrives?') },
  { id: 'as14', academy: 'allstar', icon: '📋', title: T('Setlerde ikinci seçenek', 'Second options in set plays'), question: T('Koçun ilk seçeneği kapanırsa oyun nasıl devam eder?', 'How does the play continue when the coach’s first option is denied?') },
  ...advancedUnits('pro', PRO_QUESTIONS),
  ...advancedUnits('elite', ELITE_QUESTIONS),
];

/**
 * Henüz içeriği hazırlanmamış akademilerin plan dağılımı (kategori → ders sayısı, toplam 105).
 * Ayrıntılı konu planı: docs/ACADEMY_CURRICULUM.md. Bu sayılar PLANDIR, ders değildir.
 */
export const PLANNED: Record<Exclude<AcademyId, 'rookie'>, Record<CategoryId, number>> = {
  rising: { rules: 8, skills: 12, passing: 10, offball: 11, offense: 10, defense: 12, sets: 8, inbound: 8, transition: 9, iq: 7, physical: 5, mental: 5 },
  allstar: { rules: 7, skills: 10, passing: 9, offball: 10, offense: 12, defense: 13, sets: 10, inbound: 8, transition: 9, iq: 8, physical: 4, mental: 5 },
  pro: { rules: 6, skills: 8, passing: 8, offball: 9, offense: 13, defense: 14, sets: 12, inbound: 7, transition: 9, iq: 10, physical: 4, mental: 5 },
  elite: { rules: 5, skills: 7, passing: 7, offball: 8, offense: 13, defense: 14, sets: 13, inbound: 7, transition: 9, iq: 13, physical: 4, mental: 5 },
};

/** Planlanan akademilerin üniteleri (başlıklar; dersler sonraki fazlarda). */
export const PLANNED_UNITS: Record<Exclude<AcademyId, 'rookie'>, Tx[]> = {
  rising: [T('Kurallar: ihlaller ve fauller', 'Rules: violations and fouls'), T('İki elle top hâkimiyeti', 'Two-hand ball control'), T('Doğru zamanda kat etmek', 'Cutting at the right time'), T('İki kişilik oyun: ver-kaç ve perde', 'Two-player game: give-and-go and screens'), T('Pas açıları ve pas fintleri', 'Passing angles and fakes'), T('Top tarafı savunması', 'Ball-side defense'), T('Yardım ve dönüş zamanlaması', 'Help-and-recover timing'), T('Hızlı hücumda doğru koridor', 'The right lane on the break'), T('Basit set oyunları', 'Simple set plays'), T('Odak ve takım iletişimi', 'Focus and team communication')],
  allstar: [T('Hakem işaretleri ve süre kuralları', 'Referee signals and time rules'), T('Üç kişilik hareketler', 'Three-player actions'), T('Pick and roll ve pick and pop', 'Pick and roll and pick and pop'), T('Topsuz perdeler', 'Off-ball screens'), T('Motion hücumu temelleri', 'Motion offense basics'), T('Savunma rotasyonu', 'Defensive rotation'), T('Perde savunması', 'Screen defense'), T('3\'e 2 ve geçiş savunması', '3-on-2 and transition defense'), T('Pres ve pres kırma', 'Press and press break'), T('Liderlik ve rol kabulü', 'Leadership and roles')],
  pro: [T('Kural farkları: FIBA, okul, kulüp', 'Rule differences: FIBA, school, club'), T('Savunmayı okuma', 'Reading the defense'), T('4-out ve 5-out', '4-out and 5-out'), T('Pick and roll okuma', 'Reading the pick and roll'), T('Closeout ve şut seçimi', 'Closeouts and shot selection'), T('Bölge savunmasına karşı', 'Attacking zones'), T('Savunmada iletişim ve değişim', 'Defensive communication and switching'), T('Son saniye oyunları', 'End-of-game plays'), T('Fiziksel hazırlık temelleri', 'Strength and conditioning basics'), T('Baskı altında karar', 'Decisions under pressure')],
  elite: [T('Maç yönetimi kuralları', 'Game-management rules'), T('Rotasyonları manipüle etmek', 'Manipulating rotations'), T('Avantaj yaratma ve sürdürme', 'Creating and keeping advantages'), T('Set oyunu aileleri', 'Families of set plays'), T('Savunma planları ve eşleşmeler', 'Defensive game plans and matchups'), T('Geçiş oyununun ileri prensipleri', 'Advanced transition principles'), T('Özel durumlar', 'Special situations'), T('Video ile rakip analizi', 'Scouting with video'), T('Performans ve toparlanma', 'Performance and recovery'), T('Takım kültürü ve liderlik', 'Team culture and leadership')],
};
