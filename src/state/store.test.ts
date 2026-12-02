import { beforeEach, describe, expect, it } from 'vitest';
import {
  initializeStore, RESET_EPOCH,
  DATA_KEY, PREFIX, lastWriteSucceeded, listBackups, listCorrupt, load, markLesson, migrateV1, newId, recordAnswer, recordGame,
  removeProfile, restoreBackup, safetySnapshot, update, upsertPlay, upsertProfile, wipeEverything, type Profile,
} from './store';
import { exportBackup, exportPublicPlays, importBackup } from './backup';
import { BUILTIN_PLAYS } from '../plays';

class MemStorage implements Storage {
  m = new Map<string, string>();
  block: (k: string) => boolean = () => false;
  get length() { return this.m.size; }
  clear() { this.m.clear(); this.block = () => false; }
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { if (this.block(k)) throw new Error('quota'); this.m.set(k, String(v)); }
}
const mem = new MemStorage();
(globalThis as { localStorage?: Storage }).localStorage = mem;

const prof = (over: Partial<Profile> = {}): Profile => ({
  id: newId(), name: 'A Test Oyuncusu', jersey: '7', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1, ...over,
});
const DAY = 86_400_000;

beforeEach(() => mem.clear());

describe('veri deposu', () => {
  it('açılış geçmiş işaretçisi olmayan v1 profilini ve ayarlarını korur', () => {
    mem.setItem(PREFIX + 'profile', JSON.stringify({ name: 'Deneme Oyuncusu', position: 2, teamColor: 'blue' }));
    mem.setItem(PREFIX + 'settings', JSON.stringify({ theme: 'coach', quizScope: 'all' }));
    initializeStore();
    expect(load().data.profiles[0]).toMatchObject({ name: 'Deneme Oyuncusu', position: 2, theme: 'coach', quizScope: 'all' });
    expect(mem.getItem(PREFIX + 'profile')).not.toBeNull();
    const first = mem.getItem(PREFIX + DATA_KEY);
    initializeStore();
    expect(mem.getItem(PREFIX + DATA_KEY)).toBe(first);
  });

  it('geçersiz yedek JSON nesnelerini doğrulama ile reddeder', () => {
    const d = load().data;
    for (const file of ['null', '[]', '{', '{"format":"basket-taktik-yedek","version":99}', '{"format":"basket-taktik-yedek","version":2}']) {
      expect(importBackup(d, file, (i) => `Oyuncu ${i}`)).toBeNull();
    }
  });

  it('boş başlar', () => {
    const r = load();
    expect(r.source).toBe('empty');
    expect(r.data.profiles).toEqual([]);
  });

  it('eski tek profilli veriyi kayıpsız taşır ve eski anahtarları silmez', () => {
    mem.setItem(PREFIX + 'profile', JSON.stringify({ name: 'Baba', jersey: '10', position: 1, teamColor: 'blue' }));
    mem.setItem(PREFIX + 'settings', JSON.stringify({ theme: 'coach', quizScope: 'all' }));
    mem.setItem(PREFIX + 'myPlays', JSON.stringify([{ ...BUILTIN_PLAYS[0]!, id: 'benim-x' }]));
    const r = load();
    expect(r.source).toBe('v1');
    expect(r.data.profiles[0]).toMatchObject({ name: 'Baba', jersey: '10', position: 1, teamColor: 'blue', theme: 'coach', quizScope: 'all' });
    expect(r.data.activeId).toBe(r.data.profiles[0]!.id);
    expect(r.data.myPlays.map((p) => p.id)).toEqual(['benim-x']);
    update((d) => d);
    expect(mem.getItem(PREFIX + 'profile')).not.toBeNull();
    expect(load().source).toBe('v2');
    expect(migrateV1()).not.toBeNull();
  });

  it('okunamayan veriyi ezmez: karantinaya alır ve yedekten döner', () => {
    update((d) => upsertProfile(d, prof()), 1 * DAY);
    update((d) => recordGame(d, d.activeId!, 'pas-yolu', 9), 2 * DAY); // dünkü hali yedeklendi
    mem.setItem(PREFIX + DATA_KEY, '{bozuk json');
    const r = load();
    expect(r.source).toBe('backup');
    expect(r.problems).toContain('restored');
    expect(r.data.profiles[0]!.name).toBe('A Test Oyuncusu');
    const corrupt = listCorrupt();
    expect(corrupt).toHaveLength(1);
    expect(mem.getItem(corrupt[0]!)).toContain('{bozuk json');
    // tekrar okumak yeni karantina kopyası üretmez
    load();
    expect(listCorrupt()).toHaveLength(1);
  });

  it('bozuk tek kayıtları ayıklar, sağlamları korur', () => {
    update((d) => upsertProfile({ ...d, myPlays: [{ ...BUILTIN_PLAYS[0]!, id: 'benim-a' }] }, prof()));
    const raw = JSON.parse(mem.getItem(PREFIX + DATA_KEY)!);
    raw.myPlays.push({ id: 'bozuk', steps: 'yok' });
    raw.profiles.push({ name: 'kimliksiz' });
    mem.setItem(PREFIX + DATA_KEY, JSON.stringify(raw));
    const r = load();
    expect(r.problems).toContain('dropped');
    expect(r.data.myPlays.map((p) => p.id)).toEqual(['benim-a']);
    expect(r.data.profiles).toHaveLength(1);
    expect(listCorrupt()).toHaveLength(1);
  });

  it('oku-değiştir-yaz: başka sekmenin yazdığı kaybolmaz', () => {
    const a = prof({ name: 'Baba' });
    update((d) => upsertProfile(d, a));
    // "öbür sekme" doğrudan bir oyun ekler
    update((d) => ({ ...d, myPlays: [{ ...BUILTIN_PLAYS[1]!, id: 'benim-b' }] }));
    // bu sekme eski bir kopyaya değil, güncel veriye skor yazar
    update((d) => recordGame(d, a.id, 'slalom', 4));
    const d = load().data;
    expect(d.myPlays).toHaveLength(1);
    expect(d.games[a.id]?.slalom?.best).toBe(4);
  });

  it('profiller ayrı skor tutar, en iyi skor korunur', () => {
    const a = prof({ name: 'A Test Oyuncusu' });
    const b = prof({ name: 'Baba' });
    let d = upsertProfile(upsertProfile(load().data, a), b);
    d = recordGame(d, a.id, 'sut-ustasi', 12);
    d = recordGame(d, a.id, 'sut-ustasi', 7);
    d = recordGame(d, b.id, 'sut-ustasi', 3);
    expect(d.games[a.id]!['sut-ustasi']).toMatchObject({ best: 12, played: 2 });
    expect(d.games[b.id]!['sut-ustasi']).toMatchObject({ best: 3, played: 1 });
    d = removeProfile(d, b.id);
    expect(d.games[b.id]).toBeUndefined();
    expect(d.activeId).toBe(a.id);
  });

  it('silmeden önceki güvenlik yedeğinden geri dönülür', () => {
    const a = prof();
    update((d) => upsertProfile(d, a));
    safetySnapshot('delete-profile');
    update((d) => removeProfile(d, a.id));
    expect(load().data.profiles).toHaveLength(0);
    expect(listBackups().some((b) => b.key === 'safety')).toBe(true);
    expect(restoreBackup('safety')).toBe(true);
    expect(load().data.profiles[0]!.id).toBe(a.id);
  });

  it('günlük yedekler: bugün ve önceki gün', () => {
    update((d) => upsertProfile(d, prof()), 1 * DAY);
    update((d) => d, 2 * DAY);
    update((d) => d, 3 * DAY);
    const keys = listBackups().map((b) => b.key);
    expect(keys).toContain('today');
    expect(keys).toContain('prev');
  });

  it('eski adsız yedek biçimi geri yüklenir ve var olan adları korur', () => {
    const a = prof({ name: 'A Test Oyuncusu', jersey: '23' });
    let d = upsertProfile(load().data, a);
    d = recordGame(d, a.id, 'hakem-ol', 8);
    d = { ...d, myPlays: [{ ...BUILTIN_PLAYS[0]!, id: 'benim-c' }] };
    const file = JSON.stringify({ format: 'basket-taktik-yedek', version: 2, profiles: d.profiles.map(({ name: _n, jersey: _j, ...p }) => p), myPlays: d.myPlays, games: d.games });
    expect(file).not.toContain('A Test Oyuncusu');
    expect(file).not.toContain('"23"');
    // aynı cihaza geri yükleme: ad korunur
    const same = importBackup({ ...d, myPlays: [] }, file, (i) => `Oyuncu ${i}`)!;
    expect(same.profiles[0]!.name).toBe('A Test Oyuncusu');
    expect(same.myPlays).toHaveLength(1);
    // yeni cihaz: ad yer tutucu olur, skorlar gelir
    const fresh = importBackup(load().data, file, (i) => `Oyuncu ${i}`)!;
    expect(fresh.profiles[0]!.name).toBe('Oyuncu 1');
    expect(fresh.games[a.id]!['hakem-ol']!.best).toBe(8);
    expect(fresh.activeId).toBe(a.id);
    expect(importBackup(d, 'çöp', () => 'x')).toBeNull();
  });

  it('her şeyi sil yalnız uygulamanın anahtarlarını siler', () => {
    mem.setItem('baska-uygulama', 'x');
    update((d) => upsertProfile(d, prof()));
    wipeEverything();
    expect(load().source).toBe('empty');
    expect(mem.getItem('baska-uygulama')).toBe('x');
  });

  it('açılış eski sıfırlama işaretini yazar ve aynı sürüme dönüşte veriyi korur', () => {
    mem.setItem('baska-uygulama', 'x');
    update((d) => upsertProfile(d, prof({ createdAt: 1 })));
    mem.setItem(PREFIX + 'sync.v1', '{"code":"ABCDEFGHJKLM"}');
    const original = mem.getItem(PREFIX + DATA_KEY);
    initializeStore();
    expect(mem.getItem(PREFIX + DATA_KEY)).toBe(original);
    expect(mem.getItem(PREFIX + 'sync.v1')).not.toBeNull();
    expect(mem.getItem(PREFIX + 'epoch')).toBe(RESET_EPOCH);
    expect(mem.getItem('baska-uygulama')).toBe('x');
    // ikinci açılışta yeni veri silinmez
    update((d) => upsertProfile(d, prof({ name: 'Yeni' })));
    initializeStore();
    expect(load().data.profiles).toHaveLength(2);
  });

  it('açılış farklı tarihlerde oluşturulmuş profilleri, taktik, ilerleme, cevap ve skorları korur', () => {
    const older = prof({ name: 'Eski Profil', theme: 'coach', quizScope: 'all', createdAt: 1 });
    const newer = prof({ name: 'Yeni Profil', createdAt: Date.now() });
    update((d) => {
      const withProfiles = upsertProfile(upsertProfile(d, older), newer);
      const withPlay = upsertPlay(withProfiles, { ...BUILTIN_PLAYS[0]!, id: 'benim-taktigim' });
      const withProgress = markLesson(withPlay, older.id, 'r-bosluk', 10);
      const withAnswer = recordAnswer(withProgress, older.id, { s: 'quiz', k: 'def', p: 2, q: 'sit:deneme', ok: 1 }, 11);
      return recordGame(withAnswer, newer.id, 'hakem-ol', 8, 12);
    });
    mem.setItem(PREFIX + 'sync.v1', '{"code":"ABCDEFGHJKLM"}');
    const before = load().data;
    initializeStore();
    expect(load().data).toEqual(before);
    expect(load().data.profiles.map((p) => p.name)).toEqual(['Eski Profil', 'Yeni Profil']);
    expect(mem.getItem(PREFIX + 'sync.v1')).not.toBeNull();
  });

  it('v1 yazımı kotaya takılırsa özgün veriyi korur ve yeniden açılışta göçü dener', () => {
    const legacy = JSON.stringify({ name: 'Deneme A', jersey: '11' });
    mem.setItem(PREFIX + 'profile', legacy);
    mem.block = (key) => key === PREFIX + DATA_KEY;
    initializeStore();
    expect(lastWriteSucceeded()).toBe(false);
    expect(mem.getItem(PREFIX + 'profile')).toBe(legacy);
    expect(mem.getItem(PREFIX + DATA_KEY)).toBeNull();
    mem.block = () => false;
    initializeStore();
    expect(load().source).toBe('v2');
    expect(load().data.profiles).toMatchObject([{ name: 'Deneme A', jersey: '11' }]);
  });

  it('bozuk kayıt güvenle kopyalanamadığında geçerli yedek okunur ve birincil kayıt saklanır', () => {
    update((d) => upsertProfile(d, prof()));
    safetySnapshot('deneme');
    mem.setItem(PREFIX + DATA_KEY, '{eksik');
    mem.block = (key) => key.startsWith(PREFIX + 'corrupt.');
    expect(initializeStore().source).toBe('backup');
    expect(lastWriteSucceeded()).toBe(false);
    expect(mem.getItem(PREFIX + DATA_KEY)).toBe('{eksik');
    mem.block = () => false;
    initializeStore();
    expect(load().source).toBe('v2');
    expect(listCorrupt()).toHaveLength(1);
  });

  it('geri yükleme yazılamadığında mevcut kayıt ve güvenlik yedeği durur', () => {
    update((d) => upsertProfile(d, prof({ name: 'Yedek Profil' })));
    safetySnapshot('deneme');
    update((d) => upsertProfile(d, prof({ name: 'Güncel Profil' })));
    const before = load().data;
    const safety = mem.getItem(PREFIX + 'backup.safety');
    mem.block = (key) => key === PREFIX + DATA_KEY;
    expect(restoreBackup('safety')).toBe(false);
    expect(load().data).toEqual(before);
    expect(mem.getItem(PREFIX + 'backup.safety')).toBe(safety);
  });

  it('kişisel yedek ayrıntıları geri yükler, paylaşım dosyası yalnız saha verisini içerir', () => {
    const a = prof({ name: 'Sentetik Çocuk A', jersey: '77' });
    const b = prof({ name: 'Sentetik Çocuk B', jersey: '88' });
    const source = BUILTIN_PLAYS[0]!;
    const play = { ...source, id: 'ozel-deneme', title: a.name, summary: b.name, steps: source.steps.map((s) => ({ ...s, text: 'Serbest not 77', focusNote: { '1': b.name } })) };
    let d = upsertPlay(upsertProfile(upsertProfile(load().data, a), b), play);
    d = markLesson(recordGame(d, b.id, 'hakem-ol', 4), a.id, 'r-bosluk', 60);
    d = recordAnswer(d, a.id, { s: 'ders', k: 'karar', p: 1, q: 'ak:r-bosluk:1', ok: 1 }, 70);
    const copy = importBackup(load().data, exportBackup(d), () => 'Yer Tutucu')!;
    expect(copy.profiles).toEqual(d.profiles);
    expect(copy.myPlays).toEqual(d.myPlays);
    expect(copy.activeId).toBe(b.id);
    expect(copy.progress).toEqual(d.progress);
    expect(copy.answers).toEqual(d.answers);
    expect(copy.games).toEqual(d.games);
    const shared = exportPublicPlays(d.myPlays, (n) => 'Taktik ' + n);
    for (const value of [a.name, b.name, a.id, b.id, play.id, 'Serbest not', 'focusNote', 'progress', 'profiles']) expect(shared).not.toContain(value);
    expect(JSON.parse(shared).plays[0].steps[0].players).toEqual(play.steps[0]!.players);
    expect(importBackup(d, shared, () => '')).toBeNull();
  });
});
