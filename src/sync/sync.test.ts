import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { mergeData, sameRemote, toRemote } from './merge';
import { familyCode, formatCode, isValidCode, joinFamily, leaveFamily, newFamilyCode, normalizeCode, syncNow } from './client';
import * as store from '../state/store';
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
const phone = new MemStorage();
const laptop = new MemStorage();
const use = (s: MemStorage) => ((globalThis as { localStorage?: Storage }).localStorage = s);

/** Sunucunun (schema.sql) bellek içi taklidi: aynı sürüm kuralları. */
function fakeServer() {
  const rows = new Map<string, { data: unknown; version: number }>();
  const f = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    let out: unknown = null;
    if (url.endsWith('/get_family')) {
      const r = rows.get(body.p_code);
      out = r ? { data: structuredClone(r.data), version: r.version } : null;
    } else if (url.endsWith('/put_family')) {
      const r = rows.get(body.p_code);
      if (body.p_version === 0) {
        if (r) out = { ok: false };
        else {
          rows.set(body.p_code, { data: body.p_data, version: 1 });
          out = { ok: true, version: 1 };
        }
      } else if (r && r.version === body.p_version) {
        rows.set(body.p_code, { data: body.p_data, version: r.version + 1 });
        out = { ok: true, version: r.version + 1 };
      } else out = { ok: false };
    }
    return { ok: true, status: 200, json: async () => out } as Response;
  }) as unknown as typeof fetch;
  return { f, rows };
}

const prof = (name: string, over: Partial<store.Profile> = {}): store.Profile => ({
  id: store.newId(), name, jersey: '', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1, ...over,
});

beforeAll(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://ornek.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
});
afterAll(() => vi.unstubAllEnvs());
beforeEach(() => {
  phone.clear();
  laptop.clear();
});

describe('aile kodu', () => {
  it('12 karakter, karışan harf yok, biçimlenir', () => {
    const c = newFamilyCode();
    expect(isValidCode(c)).toBe(true);
    expect(c).not.toMatch(/[01OI]/);
    expect(formatCode(c)).toMatch(/^.{4}-.{4}-.{4}$/);
    expect(normalizeCode(formatCode(c).toLowerCase())).toBe(c);
    expect(isValidCode('kisa')).toBe(false);
  });
});

describe('birleştirme', () => {
  const base = () => store.emptyData();
  it('JSONB anahtar sırası aynı veriyi yeniden yazdırmaz', () => {
    const d = toRemote(store.upsertProfile(base(), prof('Deneme')));
    const other = { ...d, profiles: [Object.fromEntries(Object.entries(d.profiles[0]!).reverse()) as store.Profile] };
    expect(sameRemote(d, other)).toBe(true);
  });
  it('iki cihazın profilleri birleşir', () => {
    const a = store.upsertProfile(base(), prof('A Test Oyuncusu'), true, 10);
    const b = store.upsertProfile(base(), prof('Baba'), true, 20);
    const m = mergeData(a, toRemote(b));
    expect(m.profiles.map((p) => p.name).sort()).toEqual(['A Test Oyuncusu', 'Baba']);
    expect(m.activeId).toBe(a.activeId); // etkin profil cihaza özel
  });
  it('aynı profilde en son değişiklik kazanır', () => {
    const p = prof('A Test Oyuncusu');
    const a = store.upsertProfile(base(), { ...p, position: 2 }, true, 10);
    const b = store.upsertProfile(base(), { ...p, position: 5 }, true, 20);
    expect(mergeData(a, toRemote(b)).profiles[0]!.position).toBe(5);
    expect(mergeData(b, toRemote(a)).profiles[0]!.position).toBe(5);
  });
  it('silinen profil geri gelmez; silindikten sonra değiştirilirse kalır', () => {
    const p = prof('A Test Oyuncusu');
    const a = store.upsertProfile(base(), p, true, 10);
    const deleted = store.removeProfile(a, p.id, 20);
    expect(mergeData(a, toRemote(deleted)).profiles).toHaveLength(0);
    expect(mergeData(deleted, toRemote(a)).profiles).toHaveLength(0);
    const edited = store.upsertProfile(a, { ...p, name: 'A Test Oyuncusu K.' }, true, 30);
    expect(mergeData(deleted, toRemote(edited)).profiles[0]!.name).toBe('A Test Oyuncusu K.');
  });
  it('skorlar asla düşmez', () => {
    const p = prof('A Test Oyuncusu');
    let a = store.upsertProfile(base(), p, true, 1);
    let b = structuredClone(a);
    a = store.recordGame(a, p.id, 'pas-yolu', 12);
    b = store.recordGame(b, p.id, 'pas-yolu', 5);
    b = store.recordGame(b, p.id, 'slalom', 3);
    const m = mergeData(a, toRemote(b));
    expect(m.games[p.id]!['pas-yolu']!.best).toBe(12);
    expect(m.games[p.id]!.slalom!.best).toBe(3);
  });
  it('çizilen oyunlar birleşir, silinen silinmiş kalır', () => {
    const x = { ...BUILTIN_PLAYS[0]!, id: 'benim-x' };
    const y = { ...BUILTIN_PLAYS[1]!, id: 'benim-y' };
    const a = store.upsertPlay(store.upsertPlay(base(), x, 1), y, 2);
    const b = store.removePlay(a, 'benim-x', 5);
    const m = mergeData(a, toRemote(b));
    expect(m.myPlays.map((p) => p.id)).toEqual(['benim-y']);
  });
});

describe('iki cihaz arası eşitleme', () => {
  it('bulunamayan aileye katılma reddedilir ve önceki bağlantı korunur', async () => {
    const { f, rows } = fakeServer();
    const previous = newFamilyCode();
    use(phone);
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code: previous, version: 1, lastSync: 0 }));
    await expect(joinFamily(newFamilyCode(), f)).rejects.toThrow();
    expect(familyCode()).toBe(previous);
    expect(rows.size).toBe(0);
  });

  it('aileden ayrıldıktan sonra geciken yanıt bağlantıyı geri yüklemez', async () => {
    use(phone);
    const code = newFamilyCode();
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code, version: 1, lastSync: 0 }));
    let finish!: (res: Response) => void;
    const f = vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; })) as typeof fetch;
    const job = syncNow(f);
    leaveFamily();
    finish({ ok: true, json: async () => ({ version: 1, data: toRemote(store.emptyData()) }) } as Response);
    await job;
    expect(familyCode()).toBeNull();
  });

  it('aile değişirken önceki aileden dönen veri yeni bağlantıya veya diske uygulanmaz', async () => {
    const { f, rows } = fakeServer();
    use(phone);
    const old = newFamilyCode(), next = newFamilyCode();
    const oldData = store.upsertProfile(store.emptyData(), prof('Önceki aile'));
    const newData = store.upsertProfile(store.emptyData(), prof('Yeni aile'));
    rows.set(next, { version: 1, data: toRemote(newData) });
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code: old, version: 1, lastSync: 0 }));
    let deliver!: (res: Response) => void;
    const delayed = vi.fn(() => new Promise<Response>((resolve) => { deliver = resolve; })) as typeof fetch;
    const previous = syncNow(delayed);
    await joinFamily(next, f);
    deliver({ ok: true, json: async () => ({ version: 1, data: toRemote(oldData) }) } as Response);
    await previous;
    expect(familyCode()).toBe(next);
    expect(store.load().data.profiles.map((p) => p.name)).toEqual(['Yeni aile']);
    expect(delayed).toHaveBeenCalledTimes(1);
  });

  it('telefonda açılan profil bilgisayarda görünür ve ters yönde de çalışır', async () => {
    const { f, rows } = fakeServer();
    // Telefon: profil oluştur, aile başlat
    use(phone);
    const sentetikOyuncu = prof('A Test Oyuncusu');
    store.update((d) => store.upsertProfile(d, sentetikOyuncu));
    const code = newFamilyCode();
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code, version: 0, lastSync: 0 }));
    await syncNow(f);
    expect(rows.get(code)?.version).toBe(1);

    // Bilgisayar: boş; aileye katıl
    use(laptop);
    await joinFamily(code, f);
    expect(familyCode()).toBe(code);
    expect(store.load().data.profiles.map((p) => p.name)).toEqual(['A Test Oyuncusu']);

    // Bilgisayarda Baba profili + skor
    const baba = prof('Baba');
    store.update((d) => store.recordGame(store.upsertProfile(d, baba), baba.id, 'hakem-ol', 7));
    await syncNow(f);

    // Telefon yeniden eşitlenince Baba'yı görür, kendi etkin profili değişmez
    use(phone);
    await syncNow(f);
    const d = store.load().data;
    expect(d.profiles.map((p) => p.name).sort()).toEqual(['A Test Oyuncusu', 'Baba']);
    expect(d.activeId).toBe(sentetikOyuncu.id);
    expect(d.games[baba.id]!['hakem-ol']!.best).toBe(7);
  });

  it('araya başka cihaz girerse (sürüm çakışması) yeniden birleştirir, kimsenin verisi kaybolmaz', async () => {
    const { f, rows } = fakeServer();
    const code = newFamilyCode();
    use(phone);
    store.update((d) => store.upsertProfile(d, prof('A Test Oyuncusu')));
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code, version: 0, lastSync: 0 }));
    await syncNow(f);
    use(laptop);
    await joinFamily(code, f);
    // Telefon eski sürümü bildiği halde, sunucuda bu arada başka bir değişiklik olsun
    const intruder = prof('Dede');
    const row = rows.get(code)!;
    const remoteData = row.data as store.AppData;
    rows.set(code, { data: toRemote(store.upsertProfile({ ...store.emptyData(), ...remoteData }, intruder, false)), version: row.version + 1 });
    use(phone);
    store.update((d) => store.upsertProfile(d, prof('Baba')));
    await syncNow(f);
    const names = store.load().data.profiles.map((p) => p.name).sort();
    expect(names).toEqual(['A Test Oyuncusu', 'Baba', 'Dede']);
    const server = rows.get(code)!.data as store.AppData;
    expect(server.profiles.map((p) => p.name).sort()).toEqual(['A Test Oyuncusu', 'Baba', 'Dede']);
  });

  it('katılan cihazdaki mevcut profiller de korunur', async () => {
    const { f } = fakeServer();
    const code = newFamilyCode();
    use(phone);
    store.update((d) => store.upsertProfile(d, prof('A Test Oyuncusu')));
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code, version: 0, lastSync: 0 }));
    await syncNow(f);
    use(laptop);
    store.update((d) => store.upsertProfile(d, prof('Baba')));
    await joinFamily(code, f);
    expect(store.load().data.profiles.map((p) => p.name).sort()).toEqual(['A Test Oyuncusu', 'Baba']);
  });

  it('sunucuya ulaşılamazsa yerel veri bozulmaz', async () => {
    use(phone);
    store.update((d) => store.upsertProfile(d, prof('A Test Oyuncusu')));
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code: newFamilyCode(), version: 0, lastSync: 0 }));
    const broken = (async () => {
      throw new Error('ağ yok');
    }) as unknown as typeof fetch;
    await syncNow(broken);
    expect(store.load().data.profiles[0]!.name).toBe('A Test Oyuncusu');
  });

  it('bir yedeğe dönüş öbür cihazlara da yayılır (sonradan eklenen silinir, yedekteki geri gelir)', () => {
    const sentetikOyuncu = prof('A Test Oyuncusu');
    const baba = prof('Baba');
    const backup = store.upsertProfile(store.emptyData(), sentetikOyuncu, true, 10); // yedek: sadece A Test Oyuncusu
    const otherDevice = store.upsertProfile(store.removeProfile(backup, sentetikOyuncu.id, 20), baba, true, 30); // sonra: A Test Oyuncusu silindi, Baba eklendi
    const restored = store.replaceWith(otherDevice, backup, 40);
    expect(restored.profiles.map((p) => p.name)).toEqual(['A Test Oyuncusu']);
    // öbür cihaz eşitlenince yedekteki hâle döner
    const synced = mergeData(otherDevice, toRemote(restored));
    expect(synced.profiles.map((p) => p.name)).toEqual(['A Test Oyuncusu']);
  });
});

describe('öğrenme ilerlemesi', () => {
  it('cihazlar arası birleşir, geri gitmez, silinen profilinki gider', () => {
    const p = prof('A Test Oyuncusu');
    const a = store.markLesson(store.upsertProfile(store.emptyData(), p, true, 1), p.id, 'bosluk', 10);
    const b = store.markLesson(store.markLesson(structuredClone(a), p.id, 'v-kesme', 20), p.id, 'bosluk', 5);
    const m = mergeData(a, toRemote(b));
    expect(m.progress[p.id]).toEqual({ bosluk: 10, 'v-kesme': 20 });
    expect(store.removeProfile(m, p.id).progress[p.id]).toBeUndefined();
    expect(store.salvage(JSON.parse(JSON.stringify({ ...m, version: 2 })))!.data.progress[p.id]!['v-kesme']).toBe(20);
  });
});
