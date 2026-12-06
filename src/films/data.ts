/**
 * Basketbol filmleri: en iyiden en kötüye. Sıra, eleştirmen ve izleyici beğenisinin genel
 * bilinen durumuna göre derlenmiş bir listedir (resmî bir sıralama değil).
 * Yaş: ABD film derecelendirmesi (G/PG = aile, PG-13 = 13+, R = 18+ / yetişkinle).
 * Fragman linki YouTube aramasıdır (video gömülmez; link bozulmaz, hep güncel kalır).
 */
export type Rating = 'G' | 'PG' | 'PG-13' | 'R';
export type Film = { title: string; year: number; rating: Rating; doc?: boolean; desc: string };

export const FILMS: Film[] = [
  { title: 'Hoop Dreams', year: 1994, rating: 'PG-13', doc: true, desc: 'NBA hayali kuran iki gencin beş yıllık gerçek hikâyesi; tüm zamanların en iyi belgesellerinden.' },
  { title: 'Hoosiers', year: 1986, rating: 'PG', desc: 'Küçük bir kasabanın lise takımı, yeni koçuyla eyalet şampiyonluğuna koşar.' },
  { title: 'He Got Game', year: 1998, rating: 'R', desc: 'Hapisteki bir baba, en iyi lise oyuncusu olan oğlunu üniversite seçimi için ikna etmeye çalışır.' },
  { title: "White Men Can't Jump", year: 1992, rating: 'R', desc: 'İki sokak basketbolcusu iddialı ikili maçlarda ortaklık kurar.' },
  { title: 'Love & Basketball', year: 2000, rating: 'PG-13', desc: 'Çocukluktan profesyonelliğe, iki basketbolcunun hem aşkı hem kariyeri.' },
  { title: 'Air', year: 2023, rating: 'R', desc: 'Nike\'ın genç Michael Jordan\'la yaptığı efsane ayakkabı anlaşmasının hikâyesi.' },
  { title: 'Hustle', year: 2022, rating: 'R', desc: 'Bir NBA yetenek avcısı İspanya\'da keşfettiği sokak oyuncusunu NBA\'e hazırlar.' },
  { title: 'Coach Carter', year: 2005, rating: 'PG-13', desc: 'Sert bir koç, notları düşük oyuncularını sahadan çekerek takımına disiplin öğretir.' },
  { title: 'Glory Road', year: 2006, rating: 'PG', desc: '1966\'da ilk kez beş siyahi oyuncuyla başlayan Texas Western takımının gerçek hikâyesi.' },
  { title: 'More Than a Game', year: 2008, rating: 'PG', doc: true, desc: 'LeBron James ve lise arkadaşlarının birlikte büyüyüp şampiyonluğa uzanan belgeseli.' },
  { title: 'Finding Forrester', year: 2000, rating: 'PG-13', desc: 'Yetenekli bir lise basketbolcusu ile münzevi bir yazarın dostluğu.' },
  { title: 'High Flying Bird', year: 2019, rating: 'R', desc: 'NBA\'deki bir lokavt sırasında bir menajerin perde arkası planı.' },
  { title: 'The Way Back', year: 2020, rating: 'R', desc: 'Eski bir lise yıldızı, okulunun takımına koç olarak hayatını toparlamaya çalışır.' },
  { title: 'Above the Rim', year: 1994, rating: 'R', desc: 'Yetenekli bir lise oyuncusu, sokak turnuvası ile kariyeri arasında seçim yapar.' },
  { title: 'Blue Chips', year: 1994, rating: 'PG-13', desc: 'Bir üniversite koçu kazanmak için kuralları esnetme baskısıyla karşılaşır.' },
  { title: 'Space Jam', year: 1996, rating: 'PG', desc: 'Michael Jordan çizgi film karakterleriyle uzaylılara karşı maça çıkar.' },
  { title: 'Shooting Stars', year: 2023, rating: 'PG-13', desc: 'LeBron James\'in lise yıllarında arkadaşlarıyla kurduğu takımın hikâyesi.' },
  { title: 'Champions', year: 2023, rating: 'PG-13', desc: 'Bir koç, zihinsel engelli oyunculardan oluşan bir takımı çalıştırırken kendini de değiştirir.' },
  { title: 'Sweetwater', year: 2023, rating: 'PG-13', desc: 'NBA sözleşmesi imzalayan ilk siyahi oyunculardan Nat "Sweetwater" Clifton\'ın hikâyesi.' },
  { title: 'The Heart of the Game', year: 2005, rating: 'PG-13', doc: true, desc: 'Bir lise kız basketbol takımını yedi yıl boyunca izleyen belgesel.' },
  { title: 'Teen Wolf', year: 1985, rating: 'PG', desc: 'Kurt adama dönüştüğünü öğrenen bir genç, okul takımının yıldızı olur.' },
  { title: 'Uncut Gems', year: 2019, rating: 'R', desc: 'Bir kuyumcunun çılgın bahisleri; Kevin Garnett ve Celtics maçları hikâyenin merkezinde.' },
  { title: 'Sunset Park', year: 1996, rating: 'R', desc: 'Bir öğretmen, basketbol bilmeden bir lise erkek takımına koç olur.' },
  { title: 'Uncle Drew', year: 2018, rating: 'PG-13', desc: 'Yaşlı sokak efsaneleri bir turnuva için yeniden bir araya gelir; rollerde NBA yıldızları var.' },
  { title: 'The Mighty Macs', year: 2011, rating: 'G', desc: 'Küçük bir kız kolejinin takımı, genç koçuyla ulusal şampiyonluk kovalar.' },
  { title: 'Like Mike', year: 2002, rating: 'PG', desc: 'Yetimhanedeki bir çocuk sihirli ayakkabılarla NBA\'de oynamaya başlar.' },
  { title: 'Semi-Pro', year: 2008, rating: 'R', desc: 'Bir lig sahibi ve oyuncu, takımını NBA\'e katılmak için kurtarmaya çalışır (komedi).' },
  { title: 'Fast Break', year: 1979, rating: 'PG', desc: 'Bir koç, New York sokaklarından topladığı oyuncularla küçük bir üniversiteye gider.' },
  { title: 'Cornbread, Earl and Me', year: 1975, rating: 'PG', desc: 'Bir mahallenin basketbol yıldızı ve ona hayran iki çocuğun hikâyesi.' },
  { title: 'One on One', year: 1977, rating: 'PG', desc: 'Burslu bir üniversite oyuncusu sert koçuna karşı ayakta kalmaya çalışır.' },
  { title: 'Heaven Is a Playground', year: 1991, rating: 'R', desc: 'Bir koç ve bir avukat Chicago sokaklarındaki gençleri basketbolla korumaya çalışır.' },
  { title: 'The Air Up There', year: 1994, rating: 'PG', desc: 'Bir yardımcı koç Afrika\'da uzun boylu bir yetenek bulmaya gider.' },
  { title: 'Forget Paris', year: 1995, rating: 'PG-13', desc: 'Bir NBA hakeminin aşk hikâyesi; maç sahneleri bolca var (romantik komedi).' },
  { title: 'The Fish That Saved Pittsburgh', year: 1979, rating: 'PG', desc: 'Kötü giden bir profesyonel takım, astrolojiyle oyuncu seçerek şansını değiştirmeye çalışır.' },
  { title: 'Amazing Grace and Chuck', year: 1987, rating: 'PG', desc: 'Bir çocuğun barış için başlattığı protestoya bir NBA yıldızı da katılır.' },
  { title: 'Celtic Pride', year: 1996, rating: 'PG-13', desc: 'İki Celtics taraftarı finalden önce rakip takımın yıldızını kaçırır (komedi).' },
  { title: 'The Sixth Man', year: 1997, rating: 'PG-13', desc: 'Ölen kardeşinin hayaleti, üniversite takımına sahada yardım eder.' },
  { title: 'Eddie', year: 1996, rating: 'PG-13', desc: 'Bir Knicks taraftarı yarışmayı kazanıp takımın koçu olur (komedi).' },
  { title: 'Believe in Me', year: 2006, rating: 'PG', desc: 'Bir koç, kasabanın kız basketbol takımını şampiyonluğa taşımaya çalışır.' },
  { title: 'Air Bud', year: 1997, rating: 'PG', desc: 'Basketbol oynayabilen bir köpek, yalnız bir çocuğun en iyi arkadaşı olur.' },
  { title: 'Thunderstruck', year: 2012, rating: 'PG', desc: 'Kevin Durant\'ın yeteneği sihirli bir topla bir çocuğa geçer.' },
  { title: 'Crossover', year: 2006, rating: 'PG-13', desc: 'İki arkadaş, sokak basketbolu ile üniversite hayalleri arasında kalır.' },
  { title: 'Rebound', year: 2005, rating: 'PG', desc: 'Kovulan bir üniversite koçu, kötü bir okul takımını çalıştırmak zorunda kalır.' },
  { title: 'Inside Moves', year: 1980, rating: 'PG', desc: 'Bir barın müdavimleri, NBA hayali olan arkadaşlarına destek olur (dram).' },
  { title: 'The Basketball Diaries', year: 1995, rating: 'R', desc: 'Bir lise basketbolcusunun bağımlılıkla savaşı; ağır konular içerir.' },
  { title: 'Space Jam: A New Legacy', year: 2021, rating: 'PG', desc: 'LeBron James, oğlunu kurtarmak için çizgi film karakterleriyle dijital bir maça çıkar.' },
  { title: 'Juwanna Mann', year: 2002, rating: 'PG-13', desc: 'Ligden atılan bir oyuncu, kadın kılığında kadınlar ligine girer (komedi).' },
  { title: 'Like Mike 2: Streetball', year: 2006, rating: 'PG', desc: 'Sihirli ayakkabılar bu kez bir sokak basketbolu turnuvasında.' },
  { title: 'Slam Dunk Ernest', year: 1995, rating: 'PG', desc: 'Sakar Ernest, sihirli ayakkabılarla bir anda basketbol yıldızı olur.' },
  { title: 'Kazaam', year: 1996, rating: 'PG', desc: 'Shaquille O\'Neal, bir çocuğun dileklerini yerine getiren bir cin rolünde.' },
];

export const trailerUrl = (f: Film) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${f.title} ${f.year} trailer`)}`;
export const familyFriendly = (f: Film) => f.rating === 'G' || f.rating === 'PG';

/** Profil ilerleme anahtarı için kalıcı kimlik (başlık + yıl). Değiştirme: izleme kayıtları buna bağlı. */
export const filmId = (f: Film) => (f.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '-' + f.year);
type Progress = Record<string, number> | undefined;
/** İzleme işareti: fw = izledim, fu = işareti kaldırdım (zaman damgası; son işlem kazanır, eşitlemede güvenli). */
export const isWatched = (p: Progress, f: Film) => (p?.['fw:' + filmId(f)] ?? 0) > (p?.['fu:' + filmId(f)] ?? 0);
export function watchEntry(p: Progress, f: Film, on: boolean, now: number): Record<string, number> {
  const id = filmId(f);
  const last = Math.max(p?.['fw:' + id] ?? 0, p?.['fu:' + id] ?? 0);
  return { [(on ? 'fw:' : 'fu:') + id]: Math.max(now, last + 1) };
}
