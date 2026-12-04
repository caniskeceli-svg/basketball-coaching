import type { Point } from '../../../lib/geom';
import type { PlayerId } from '../../../plays/schema';
import type { Block, Option, Scene, Tx } from '../../types';
import { learn, no, ok, P, scene, step, tx, unit } from '../kit';

const choice = (q: Tx, options: Option[], view?: Scene): Block => ({ t: 'choice', q, options, scene: view, assess: true });
const route = (q: Tx, view: Scene, you: PlayerId, to: Point, why: Tx, avoid?: PlayerId): Block =>
  ({ t: 'draw', q, scene: view, you, to, why, avoid, radius: 1 });
const order = (q: Tx, items: Tx[], why: Tx): Extract<Block, { t: 'order' }> => ({ t: 'order', q, items, why });

const rimRead = scene({ O1: P(10, 5.1), O2: P(13, 2.4), D1: P(9, 3.5), D2: P(12, 4.4) }, 'O1');
const cornerExit = scene({ O1: P(13.3, 2.3), O2: P(10.8, 9.3), O3: P(7.5, 4.2), D1: P(11.9, 2.6), D3: P(10.2, 3.4) }, 'O1');
const receive = scene({ O1: P(11.8, 8.1), O2: P(7.1, 11), D1: P(10.8, 6.3), D2: P(7.8, 9.5) }, 'O2');
const closeout = scene({ O1: P(2.4, 7.8), O2: P(7.8, 10.2), D1: P(3.5, 6.8), D2: P(7.9, 7.8) }, 'O1');
const inside = scene({ O1: P(5.4, 3.9), D1: P(6.6, 3), O2: P(2.3, 6.5), D2: P(3.8, 4.7) }, 'O1');
const pressure = scene({ O1: P(10.8, 9), O2: P(3.6, 8.5), D1: P(11.3, 8.3), D2: P(10, 7.3) }, 'O1');
const closeLeft = scene({ O1: P(12.3, 6.8), O2: P(7.8, 9.6), D1: P(11.5, 6), D2: P(7.0, 5.1) }, 'O1');
const reboundOutlet = scene({ O1: P(7.6, 2.9), O2: P(12.7, 6.6), O3: P(2.2, 7.4), D1: P(7.5, 4.5), D2: P(4.4, 5.6) }, 'O1');

export const foundationLessons = unit('allstar', 'as13', [
  {
    id: 'as-dis-omuz-bitiris', cat: 'skills', diff: 2, min: 4, tags: ['shooting', 'reading', 'footwork'], src: ['wabc'],
    title: tx('Pota yanında dış omuz', 'Outside shoulder at the rim'),
    goal: tx('Savunmacının geliş yönüne bakıp topu hangi elde bitireceğini seçebilir.', 'Read the defender’s approach and select the safer finishing hand.'),
    blocks: [
      learn('Yardım savunmacısı iç omzuna geliyorsa gövdeni top ile rakip arasına koy. Sağdan girişte dış elinle uzanmak, savunmacının uzanma mesafesini büyütür.', 'If help approaches your inside shoulder, put your body between the defender and the ball. From the right, extending with your outside hand puts the ball farther away.', rimRead, 'O1'),
      route(tx('1’i yardımın dışındaki sağ pota kenarına götür.', 'Draw 1 toward the right side of the rim, outside the help.'), rimRead, 'O1', P(8.7, 1.7), tx('Sağ bitiriş hattı, topu iç taraftaki savunmacıdan uzak tutar.', 'The right finishing lane keeps the ball away from the defender inside.'), 'D1'),
      choice(tx('Bu kez yardım sağ dış omzunu kapadı. Doğrudan sağ elle uzanman güvenli mi?', 'Help now seals your outside right shoulder. Is extending with your right hand still safe?'), [
        no('Sağ el her zaman güvenli', 'The right hand is always safe', 'Bu konumda yardım zaten topun sağ tarafında bekliyor.', 'In this position the helper is already waiting on the ball’s right side.'),
        ok('Açık tarafı yeniden oku', 'Read the open side again', 'Dengeyle durabilir, açı varsa ters bitirebilir ya da topu dışarı çıkarabilirsin.', 'You can stop on balance, finish on the other side if available, or pass out.'),
      ]),
    ],
    recap: tx('Bitiriş elini potanın tarafı kadar yardımın yeri belirler.', 'The help defender’s position matters as much as the side of the rim.'),
  },
  {
    id: 'as-kose-cikis-pivotu', cat: 'skills', diff: 2, min: 4, tags: ['footwork', 'passing', 'passAngle'], src: ['wabc', 'fiba-rules'], ruleArticles: '25.2.1',
    title: tx('Köşeden çıkış pivotu', 'Pivot out of the corner'),
    goal: tx('Köşede baskı altındayken pivotu koruyarak geri pas açısını bulabilir.', 'Keep a legal pivot and find a release pass under corner pressure.'),
    blocks: [
      learn('Köşe çizgileri kaçış alanını daraltır. Pivot ayağı sabitken omzunu çizginin dışına değil, sahayı görebileceğin yukarı çıkışa çevir.', 'The corner sidelines squeeze your escape space. Keep your pivot foot planted and turn your shoulder upcourt so you can see the outlet.', cornerExit, 'O1'),
      {
        t: 'pass', scene: cornerExit, you: 'O1', open: ['O2'],
        q: tx('Köşeden güvenli çıkış için gerideki arkadaşını işaretle.', 'Tap the teammate above the corner who offers a safe outlet.'),
        why: tx('2 çizgiye sıkışmadı ve ona giden pas yolu açık.', '2 is clear of the sideline and the passing lane is open.'),
      },
      choice(tx('Pivot ayağını kaldırıp topu hâlâ elinde tutarak yeni driplinge başlarsan ne olur?', 'What happens if you lift your pivot foot while still holding the ball to begin a dribble?'), [
        ok('Adımlama olur', 'It is traveling', 'Driplinge başlarken top, pivot ayağı kalkmadan önce elden çıkmalıdır.', 'To start a dribble, release the ball before lifting the pivot foot.'),
        no('Top yere değinceye kadar serbest', 'It is legal until the ball hits the floor', 'Kural yerle temastan değil, topun elden çıkma anından söz eder.', 'The rule uses the moment the ball leaves your hand, not when it touches the floor.'),
      ]),
    ],
    recap: tx('Önce pivotu koru, sonra açık geri pası bul.', 'Keep your pivot first, then find the open release pass.'),
  },
  {
    id: 'as-yakalarken-yerles', cat: 'skills', diff: 2, min: 4, tags: ['shooting', 'footwork', 'timing'], src: ['wabc'],
    title: tx('Alçak pas gelince şut penceresi', 'The shot window after a low pass'),
    goal: tx('Denge bozan gecikmiş pasta şut hazırlığı ile son kararı birbirinden ayırabilir.', 'Separate early shot preparation from the final read when a late, low pass costs balance.'),
    blocks: [
      learn('Boş şutun süresi pas gelirken başlar. Ellerini göster, dizlerini hazır tut ve pas geldiğinde dengede durabilecek kadar kısa bir ayak düzeni seç.', 'Your window for an open shot begins as the pass travels. Show your hands, soften your knees and use short steps so the catch leaves you balanced.', receive, 'O1'),
      order(tx('Pas gelmeden başlayan şut hazırlığını sırala.', 'Put the catch-and-shoot preparation in order.'), [
        tx('Pasör topu tutarken ellerini göster', 'Show your hands while the passer has the ball'),
        tx('Top havadayken ayaklarını dengele', 'Balance your feet while the ball is in flight'),
        tx('Yakalayınca savunmayı okuyup karar ver', 'Read the defender and decide after the catch'),
      ], tx('Hazırlık erken başlar, son karar topu aldığında kalan boşluğa göre verilir.', 'Preparation begins early; the final decision depends on the space left at the catch.')),
      choice(tx('Pas alçak geldi, dengen bozuldu ve savunmacı yetişti. Ne yaparsın?', 'The pass is low, you lose balance, and the defender gets there. What now?'), [
        no('Aynı hızda şuta kalk', 'Rush the planned shot', 'İlk boşluk kapanmış ve ayakların dengeli değil.', 'The original window has closed and your feet are off balance.'),
        ok('Topu kontrol et ve yeniden oku', 'Control the ball and read again', 'Yeni pas veya sürüş açısı, dengesi bozuk şuttan daha iyi olabilir.', 'A new passing or driving angle can be better than an off-balance shot.'),
      ]),
    ],
    recap: tx('Erken hazırlanmak, açık şutu zorlamak zorunda olduğun anlamına gelmez.', 'Early preparation gives you a choice when the catch arrives.'),
  },
  {
    id: 'as-fren-adimi', cat: 'skills', diff: 2, min: 4, tags: ['dribble', 'footwork', 'closeout'], src: ['wabc'],
    title: tx('Savunmacıyı fren adımıyla oku', 'Read the defender with a brake step'),
    goal: tx('Hızlı kapanışa karşı kısa bir yavaşlamadan sonra açık sürüş tarafını seçebilir.', 'Slow under control against a hard closeout and choose the open driving side.'),
    blocks: [
      learn('Kapanan savunmacı hızını kesemiyorsa onun koştuğu çizgi sana bir ipucu verir. Önce kısa bir fren adımıyla dengeni bul, sonra açık omuzdan ivmelen.', 'A defender who cannot slow their closeout shows you which line they are committed to. Use a short brake step to regain balance, then accelerate past the open shoulder.', closeout, 'O1'),
      route(tx('1’in frenledikten sonra dış kanada kaçış yolunu çiz.', 'Draw 1’s escape toward the outside lane after slowing down.'), closeout, 'O1', P(1.1, 4.2), tx('Dış tarafta omuz omuza temas olmadan ileri çıkabileceğin bir koridor var.', 'The outside gap gives you a route forward without stepping into the defender.'), 'D1'),
      choice(tx('Savunmacı iki ayağıyla dengede ve sürüş yolunda. Hız değişimi tek başına yeter mi?', 'The defender is balanced on both feet and seals the drive. Is changing speeds alone enough?'), [
        ok('Bir sonraki açık seçeneğe geç', 'Move to the next open option', 'Yol kapalıysa durup pas açısı aramak hücumu sürdürür.', 'If the lane is sealed, stopping and finding a pass keeps the offense alive.'),
        no('Dengeli gövdenin içinden hızlan', 'Accelerate through the balanced defender', 'Dolu çizgiye hızlanmak temas ve top kaybı riskini büyütür.', 'Driving into the sealed line increases contact and turnover risk.'),
      ]),
    ],
    recap: tx('Fren adımı karar için zaman kazandırır, karar açık alana göre verilir.', 'A brake step buys decision time; choose based on the open space.'),
  },
  {
    id: 'as-ters-rim-koruma', cat: 'skills', diff: 3, min: 5, tags: ['shooting', 'footwork', 'reading'], src: ['wabc'],
    title: tx('Pota, bitirişte perde olabilir', 'Use the rim as a shield'),
    goal: tx('Savunma içeride kalınca potanın öbür tarafına geçmek için açık dip yolunu tanıyabilir.', 'Recognize a clear baseline path to a protected reverse finish when the defender stays inside.'),
    blocks: [
      learn('Savunmacı potanın ön tarafında yükseliyorsa dip çizgi yolu açıkken potanın öbür yanına geçebilirsin. Topu çemberin altından uzakta tut ve iniş alanına bak.', 'When the defender jumps on the front side of the rim, a clear baseline lane can let you finish on the far side. Keep the ball away from the underside of the rim and check the landing space.', inside, 'O1'),
      route(tx('1’i savunmacının iç tarafından geçirmeden potanın öbür dip tarafına götür.', 'Draw 1 to the far baseline side without cutting through the defender.'), inside, 'O1', P(8.6, 0.95), tx('Dip yolundan geçmek gövde temasını azaltır, çemberi top ile iç savunmacı arasında bırakabilir.', 'The baseline path avoids the defender’s body and can put the rim between the ball and the inside defender.'), 'D1'),
      choice(tx('Dip çizgi boyunca ikinci savunmacı bekliyorsa hangi okumayı yaparsın?', 'If a second defender waits along the baseline, what is your read?'), [
        no('Çember beni korur, her durumda dön', 'The rim protects me, so always reverse', 'İkinci savunmacı çemberin koruyamadığı çıkış yolunda.', 'The second defender is in the exit lane where the rim cannot protect you.'),
        ok('Girişte dur veya açık arkadaşı bul', 'Stop early or find the open teammate', 'Dip yolunun sonunu okumak, kapalı hatta yakalanmanı önler.', 'Reading the far end of the baseline keeps you out of a trapped lane.'),
      ]),
    ],
    recap: tx('Ters bitiriş ancak dip yolunun girişi ve çıkışı açıkken bir seçenektir.', 'A reverse finish is an option when both ends of the baseline lane are open.'),
  },
  {
    id: 'as-geri-dripling-koridor', cat: 'skills', diff: 2, min: 4, tags: ['dribble', 'spacing', 'reading'], src: ['wabc'],
    title: tx('Geri dripling ile pas açısı aç', 'Create a passing angle with a retreat dribble'),
    goal: tx('İki savunmacı toplanırken topu sürerek açık geriye çıkış koridorunu kullanabilir.', 'Retreat with a live dribble into an open escape lane when two defenders converge.'),
    blocks: [
      learn('İkinci savunmacı öne çıkınca dip tarafa devam etmek alanı daraltır. Driplingin hâlâ açıksa geriye bir adım al, iki savunmacıyı gör ve pas açını yeniden kur.', 'When the second defender steps up, continuing toward the baseline shrinks your space. If your dribble is still live, retreat one step, see both defenders and rebuild your passing angle.', pressure, 'O1'),
      route(tx('1’i baskının önünden boş üst koridora geri çıkar.', 'Draw 1 away from the trap toward the open higher lane.'), pressure, 'O1', P(10.7, 12), tx('Geri çıkış görüş alanını açar ve savunmacıları pas yönünden uzaklaştırır.', 'Retreating restores your vision and pulls the defenders away from the passing angle.')),
      choice(tx('Baskıyı görünce topu iki elle tuttun. Geri driplinge devam edebilir misin?', 'You picked up the ball with both hands. Can you resume the retreat dribble?'), [
        ok('Pivot ve pasla çöz', 'Solve it with a pivot and pass', 'Dripling bitti. Pivotu koruyup boş arkadaşına bakabilirsin.', 'Your dribble ended. Keep a legal pivot and look for an open teammate.'),
        no('Geriye doğru olduğu için yeniden sür', 'Start dribbling again because it is backward', 'Yön değişmesi biten driplingi yeniden başlatma hakkı vermez.', 'Changing direction does not let you restart a dribble you ended.'),
      ]),
    ],
    recap: tx('Baskının yönünü erken görünce driplingi açık tutmak yeni pas açısı verir.', 'Seeing the trap early lets a live dribble buy a new passing angle.'),
  },
  {
    id: 'as-fint-tek-dripling', cat: 'skills', diff: 2, min: 4, tags: ['shooting', 'closeout', 'footwork'], src: ['wabc'],
    title: tx('Şut fintinden tek driplinge', 'Shot fake into one dribble'),
    goal: tx('Yükselen savunmacının boş bıraktığı yana bir dripling ile çıkıp yeniden dengelenebilir.', 'Use one dribble to step around an airborne closeout and regain balance.'),
    blocks: [
      learn('Şut finti savunmacıyı yerden kaldırırsa iniş çizgisinden çık. Tek kontrollü dripling, önündeki boşluğu kullanıp ayaklarını yeniden şuta hazırlamaya yeterli olabilir.', 'If the shot fake lifts the defender off the ground, leave their landing line. A single controlled dribble can use the gap and let your feet reset.', closeLeft, 'O1'),
      route(tx('Şut fintinden sonra 1’in boş sağ yana çıkışını çiz.', 'Draw 1 toward the open right side after the shot fake.'), closeLeft, 'O1', P(14.2, 7.1), tx('Tek dripling ile savunmacının iniş hattının dışına çıkarsın.', 'One dribble takes you out of the defender’s landing line.'), 'D1'),
      {
        t: 'choice', multi: true, assess: true, q: tx('Savunmacı fintte yerde kaldı, yardım da sağda. Hangi iki karar güvenli?', 'The defender stays down and help is on the right. Which two decisions are safe?'),
        options: [
          ok('Açık pası kullan', 'Use the open pass', 'Top, yardımın kapattığı koridora girmeden dolaşır.', 'The ball moves without driving into the covered lane.'),
          ok('Dengeyi ve topu koruyup yeniden oku', 'Stay balanced, protect the ball, and read again', 'Fintte savunma yerinden oynamadı. Zorlamadan yeni bir açı bekleyebilirsin.', 'The defenders did not move on the fake. You can wait for a new angle without forcing it.'),
          no('Aynı yöne sürüşü zorla', 'Force the same drive', 'İki savunmacı sürüş koridorunu birlikte kapatmış durumda.', 'Two defenders have closed that driving lane together.'),
        ],
      },
    ],
    recap: tx('Fint boşluğu açarsa kullan. Savunma yerinde kalırsa yeni karar ver.', 'Use the gap if the fake opens one. If the defense stays home, make a new read.'),
  },
  {
    id: 'as-ribaund-sonrasi-yonel', cat: 'skills', diff: 2, min: 4, tags: ['rebound', 'footwork', 'passAngle'], src: ['wabc'],
    title: tx('Ribaunddan sonra yüzünü sahaya dön', 'Face the court after a rebound'),
    goal: tx('Ribaundu iki elle güvene aldıktan sonra baskıdan uzak ilk pası seçebilir.', 'Secure a rebound with two hands and select the first pass away from pressure.'),
    blocks: [
      learn('Ribaunddan sonra topu iki elle tutup dengeli in. Yardım savunmacısına sırtın dönükken pası tahmin etmek yerine dış omzundan sahayı tara.', 'Secure the rebound with both hands and land balanced. Before guessing at an outlet with your back to pressure, look over your outside shoulder.', reboundOutlet, 'O1'),
      {
        t: 'pass', scene: reboundOutlet, you: 'O1', open: ['O2'],
        q: tx('Baskının olmadığı sağ dış pas hedefini işaretle.', 'Tap the right-side outlet away from pressure.'),
        why: tx('2’ye giden dış çizgi açık, sol tarafa yardım savunmacısı yakın.', 'The outside lane to 2 is clear; the helper is close to the left outlet.'),
      },
      choice(tx('Takım arkadaşların henüz pas için yüzünü dönmedi. İlk güvenli adım ne?', 'Your teammates have not turned to receive yet. What is the safe first step?'), [
        no('Tek elle uzak pası gönder', 'Throw a long one-handed pass', 'Hazır olmayan alıcı topu görmeyebilir, baskı pas arasına dönüşebilir.', 'An unready receiver can miss the ball and turn pressure into an interception.'),
        ok('Topu koru ve hazır bir hedef bekle', 'Protect the ball and wait for a ready receiver', 'Göz teması ve açık pas yolu kurulunca geçişe temiz başlayabilirsin.', 'Eye contact and a clear lane let you start transition cleanly.'),
      ]),
    ],
    recap: tx('İlk pas, ribaundun devamıdır. Dengeyi ve görüşü önce kur.', 'The outlet continues the rebound. Establish balance and vision first.'),
  },
]);

const horns = scene({ O1: P(7.5, 11), O4: P(5.1, 5.8), O5: P(9.9, 5.8), O2: P(13.8, 2.1), O3: P(1.4, 2), D1: P(7.3, 10), D4: P(6.1, 8.3), D5: P(10.9, 5.0) }, 'O1');
const floppy = scene({ O1: P(7.5, 10.6), O2: P(7.0, 2), O3: P(11, 3.0), O4: P(4, 3.4), O5: P(4.1, 5.4), D2: P(8.3, 2.6), D4: P(4.9, 4.3) }, 'O1');
const flex = scene({ O1: P(11.8, 7.7), O2: P(13.0, 2.0), O3: P(4.4, 3.3), O4: P(8.8, 3.1), O5: P(3.0, 8.2), D2: P(12.1, 3.6), D4: P(8.0, 4.2) }, 'O1');
const zipper = scene({ O1: P(11.5, 8.8), O2: P(7.4, 2.8), O3: P(2.2, 5.5), O4: P(7.0, 5.5), O5: P(12.5, 3.6), D2: P(8.5, 3.8), D4: P(6.2, 5) }, 'O1');

export const setLessons = unit('allstar', 'as14', [
  {
    id: 'as-horns-dirsek-degistir', cat: 'sets', diff: 2, min: 4, tags: ['setplay', 'reading', 'passAngle'], src: ['wabc'],
    title: tx('Horns’ta açık dirsek', 'The open elbow in Horns'),
    goal: tx('İki dirsek oyuncusundan pas yolu kapalı olanı atlayıp açık giriş tarafını seçebilir.', 'Skip the denied elbow and choose the open Horns entry.'),
    blocks: [
      learn('Horns dizilişinde iki oyuncu serbest atış çizgisinin dirseklerindedir. Giriş pası her zaman aynı tarafa gitmez. Bir dirsek önden kapatılırsa öbür dirseği oku.', 'Horns places two players at the elbows. The entry pass does not always go to one side. If one elbow is denied from the front, read the other elbow.', horns, 'O1'),
      { t: 'pass', q: tx('Sol dirseğe giden çizgi dolu. Topu açık dirseğe aktar.', 'The left elbow lane is occupied. Pass to the open elbow.'), scene: horns, you: 'O1', open: ['O5'], why: tx('5 sağ dirsekte, pas yolu savunmacının arkasında kalmıyor.', '5 is at the right elbow and the lane is not screened by a defender.') },
      choice(tx('Top sağ dirseğe gitti. Sağ köşe oyuncusu, topun yanına koşarsa ne olur?', 'The ball went to the right elbow. What happens if the right corner sprints toward the ball?'), [
        no('Köşeyi terk etmek her zaman avantaj', 'Leaving the corner always creates an advantage', 'Top çevresinde iki hücumcu birikir ve savunmacı iki tehdidi görebilir.', 'Two attackers crowd the ball and one defender can see both threats.'),
        ok('Köşe genişliğini koru, işaret gelince kat et', 'Keep corner width and cut on the signal', 'Köşe savunmacısını uzakta tutmak dirsek oyuncusuna karar alanı verir.', 'Holding the corner defender wide gives the elbow player room to read.'),
      ]),
    ],
    recap: tx('İki dirsek giriş için, iki köşe genişlik için çalışır.', 'The elbows offer entries and the corners provide width.'),
  },
  {
    id: 'as-floppy-kapi-oku', cat: 'sets', diff: 3, min: 5, tags: ['setplay', 'offballScreen', 'shooting'], src: ['wabc'],
    title: tx('Floppy’de çıkış kapısını seç', 'Choose the Floppy exit'),
    goal: tx('Dipten çıkan şutörün, onu takip eden savunmacıya göre tek ya da çift perde tarafını seçmesini açıklayabilir.', 'Explain how the shooter chooses a single- or double-screen exit based on the chase.'),
    blocks: [
      learn('Floppy’de şutör çemberin altında bekler ve iki yandaki perdelerden birini seçer. Savunmacı sağ omzu kapattıysa top bekleyen sol çıkışa erken karar ver.', 'In Floppy, the shooter starts under the rim with screens on both sides. If the defender sits on the right shoulder, commit early to the left exit while the passer can see you.', floppy, 'O2'),
      route(tx('2’yi sol perde yoluyla boş dış noktaya çıkar.', 'Draw 2 out through the left screening side.'), floppy, 'O2', P(2.2, 6.7), tx('2 sol tarafta perdeleri kullanır, pasör onu tüm çıkış boyunca görebilir.', '2 can use the left screens while the passer can see the whole exit.'), 'D2'),
      choice(tx('Savunmacı sol çıkışı önden kesti, sağdaki perde hazır. Şutör ne yapabilir?', 'The defender steps in front of the left exit while the right screen is set. What can the shooter do?'), [
        ok('Sağ çıkışı kullan', 'Use the right exit', 'İkinci kapı aynı setin geçerli devamıdır, pasörü yeniden görürsün.', 'The second door is a valid read within the same set and restores a passing angle.'),
        no('Önden kapatılan çizgide dur', 'Stay in the denied left lane', 'Pas yolu kilitlenir ve şutör savunmacısıyla aynı noktaya sıkışır.', 'It leaves the passing lane sealed and traps the shooter beside the defender.'),
      ]),
    ],
    recap: tx('Floppy çıkışını setin adı değil, savunmacının kapattığı taraf seçtirir.', 'Choose the Floppy exit by reading which side the defender takes away.'),
  },
  {
    id: 'as-flex-dip-sira', cat: 'sets', diff: 3, min: 5, tags: ['setplay', 'cutting', 'offballScreen'], src: ['wabc'],
    title: tx('Flex’te kat ve ikinci perde', 'Flex cut and the second screen'),
    goal: tx('Dipteki katın zamanlamasını ve kat kapandığında perdeciye kurulan ikinci perdeyi sıralayabilir.', 'Sequence the baseline cut and the second screen for the screener when the cut is denied.'),
    blocks: [
      learn('Flex’te top kanada geçince dipteki oyuncu yakın perdeyi kullanarak çemberi keser. Bu pas kapanırsa ilk perdeyi kuran oyuncu ikinci bir perdeden çıkar.', 'In Flex, the wing catch triggers a baseline cut off a nearby screen. If that pass is denied, the first screener comes off a second screen.', flex, 'O2'),
      route(tx('2’nin ilk perdeyi kullanarak dipte çembere kat etme yolunu çiz.', 'Draw 2’s baseline cut to the rim around the first screen.'), flex, 'O2', P(6.0, 1.9), tx('Dip katı pas görüşüne girer. Savunmacı yolunu kapatırsa ikinci perdeyi bekle.', 'The cut enters the passing window. If the defender seals it, the second screen is next.'), 'D2'),
      {
        ...order(tx('İlk pas kapanınca Flex sırası nasıl ilerler?', 'What stays in order when the first Flex pass is denied?'), [
          tx('Kanat oyuncusu topu alır', 'The wing catches the ball'),
          tx('Dip oyuncusu perdeyi kullanıp çembere kat eder', 'The baseline player cuts off the screen'),
          tx('İlk perdeci üstte kurulan ikinci perdeyi kullanır', 'The first screener uses the second screen above'),
        ], tx('İkinci perdeyi doğru zamanda kurmak, ilk okumayı kestirmeden yeni pas penceresi açar.', 'Timing the second screen opens a new window without cutting off the first read.')),
        assess: true,
      },
    ],
    recap: tx('Flex bir pası zorlamak yerine perdeciye yeni bir seçenek hazırlar.', 'Flex creates another option for the screener when the first pass is denied.'),
  },
  {
    id: 'as-zipper-ust-guvenlik', cat: 'sets', diff: 2, min: 4, tags: ['offballScreen', 'setplay', 'spacing'], src: ['wabc'],
    title: tx('Zipper çıkışında üst boşluk', 'The high space in a zipper cut'),
    goal: tx('Dipten üste çıkan oyuncuya pas açılamadığında güvenlik noktasını doldurabilir.', 'Fill a safety outlet when a zipper cutter is denied at the top.'),
    blocks: [
      learn('Zipper çıkışında dipteki oyuncu yukarı perdeyle tepeye çıkar. Yüksek pas yolu kapanırsa ters oyuncu çizgi boyunca görünür kalıp yeni bir açı açar.', 'A zipper cut brings a baseline player up to the top off a screen. If the high lane is denied, the opposite player stays visible along the perimeter to reopen an angle.', zipper, 'O2'),
      route(tx('2’nin kurulan perdeyi kullanarak tepeye çıkışını çiz.', 'Draw 2 up to the top using the set screen.'), zipper, 'O2', P(7.2, 10.2), tx('Üst çıkış topu taşıyan oyuncuya görünür bir alıcı verir.', 'The high cut presents a visible receiver to the ball handler.'), 'D2'),
      choice(tx('Savunmacı 2’nin tepe çıkışının önüne geçti. 3 nerede güvenlik olur?', 'The defender jumps in front of 2’s top cut. Where does 3 give a safety outlet?'), [
        ok('Ters dış alanda pas görebildiği yerde', 'On the opposite perimeter with a visible lane', 'Dışarıda kalınca savunma top ve iki alıcı arasına aynı anda giremez.', 'Holding outside width keeps one defender from covering the ball and both outlets.'),
        no('2’nin çıktığı aynı çizgide', 'On the exact line of 2’s cut', 'Aynı şeridi doldurmak savunmacıya ikinci alıcıyı kolaylaştırır.', 'Filling that same lane lets the defender cover the second receiver too.'),
      ]),
    ],
    recap: tx('Kapalı bir üst çıkışı, ayrı bir dış pas açısıyla destekle.', 'Support a denied high cut with a different outside passing angle.'),
  },
]);

export const foundationPractice: Partial<Record<string, Block[]>> = {
  'as-perdeci-gorevi': [
    order(tx('Topsuz perdeci olarak üç işi sıraya diz.', 'Order the three jobs of an off-ball screener.'), [
      tx('Kat eden arkadaşın savunmacısını bul', 'Locate the cutter’s defender'),
      tx('Temas öncesi ayaklarınla sabit bir perde açısı kur', 'Plant and set the angle before contact'),
      tx('Arkadaşın geçince ikinci pas için boşluğa açıl', 'Open into space for the second pass after the cutter clears'),
    ], tx('Perde kat eden oyuncuya zaman verir. Erken hareket eden perdeci o zamanı geri alır.', 'The screen buys time for the cutter. Moving early takes that time away.')),
  ],
  'as-yeniden-perde': [
    { t: 'zone', court: 'half', scene: step('yan-pnr', 0), zone: 'wing', q: tx('Yan perdede yön değişince pasın açık kalabileceği kanat bölgesine dokun.', 'Tap a wing area that can keep a passing outlet when the side screen changes direction.'), why: tx('Kanat, top ve pota arasındaki daralan hattan ayrı bir pas açısı sunar.', 'The wing offers an outlet separate from the narrowing line between the ball and the rim.') },
  ],
};
