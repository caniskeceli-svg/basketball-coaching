import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyResetEpoch, RESET_AT, RESET_EPOCH,
  DATA_KEY, PREFIX, exportBackup, importBackup, listBackups, listCorrupt, load, migrateV1, newId, recordGame,
  removeProfile, restoreBackup, safetySnapshot, update, upsertProfile, wipeEverything, type Profile,
} from './store';
import { BUILTIN_PLAYS } from '../plays';

class MemStorage implements Storage {
  m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
}
const mem = new MemStorage();
(globalThis as { localStorage?: Storage }).localStorage = mem;

const prof = (over: Partial<Profile> = {}): Profile => ({
  id: newId(), name: 'Ayaz', jersey: '7', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1, ...over,
});
const DAY = 86_400_000;

beforeEach(() => mem.clear());

describe('veri deposu', () => {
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
    expect(r.data.profiles[0]!.name).toBe('Ayaz');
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
    const a = prof({ name: 'Ayaz' });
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

  it('yedek dosyasına ad ve forma numarası girmez; içe aktarma birleştirir', () => {
    const a = prof({ name: 'Ayaz', jersey: '23' });
    let d = upsertProfile(load().data, a);
    d = recordGame(d, a.id, 'hakem-ol', 8);
    d = { ...d, myPlays: [{ ...BUILTIN_PLAYS[0]!, id: 'benim-c' }] };
    const file = exportBackup(d);
    expect(file).not.toContain('Ayaz');
    expect(file).not.toContain('"23"');
    // aynı cihaza geri yükleme: ad korunur
    const same = importBackup({ ...d, myPlays: [] }, file, (i) => `Oyuncu ${i}`)!;
    expect(same.profiles[0]!.name).toBe('Ayaz');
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

  it('toplu sıfırlama her cihazda bir kez çalışır', () => {
    mem.setItem('baska-uygulama', 'x');
    update((d) => upsertProfile(d, prof({ createdAt: RESET_AT - 1000 })));
    mem.setItem(PREFIX + 'sync.v1', '{"code":"ABCDEFGHJKLM"}');
    expect(applyResetEpoch()).toBe(true);
    expect(load().source).toBe('empty');
    expect(mem.getItem(PREFIX + 'sync.v1')).toBeNull();
    expect(mem.getItem(PREFIX + 'epoch')).toBe(RESET_EPOCH);
    expect(mem.getItem('baska-uygulama')).toBe('x');
    // ikinci açılışta yeni veri silinmez
    update((d) => upsertProfile(d, prof({ name: 'Yeni' })));
    expect(applyResetEpoch()).toBe(false);
    expect(load().data.profiles[0]!.name).toBe('Yeni');
  });

  it('sıfırlamadan sonra (eski sürümde bile) oluşturulan profil korunur, eskiler silinir', () => {
    update((d) => upsertProfile(upsertProfile(d, prof({ name: 'Eski', createdAt: RESET_AT - 5000 })), prof({ name: 'Can', createdAt: RESET_AT + 5000 })));
    mem.setItem(PREFIX + 'sync.v1', '{"code":"ABCDEFGHJKLM"}');
    applyResetEpoch();
    expect(load().data.profiles.map((p) => p.name)).toEqual(['Can']);
    expect(mem.getItem(PREFIX + 'sync.v1')).not.toBeNull();
  });
});
