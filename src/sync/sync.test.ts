import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { familyDataSchema } from '../../scripts/family-data-schema';
import { mergeData, sameRemote, toRemote } from './merge';
import { CONNECTION_KEY, connectionChanged, familyConnection, formatCode, getStatus, isValidCode, joinFamily, leaveFamily, normalizeCode, openOwner, restoreServerBackup, resumeFamily, syncNow } from './client';
import { FamilyError, gateway } from './auth';
import * as store from '../state/store';
import { exportBackup } from '../state/backup';
import { BUILTIN_PLAYS } from '../plays';

vi.mock('./auth', async (importOriginal) => ({
  ...await importOriginal<typeof import('./auth')>(),
  syncConfigured: () => true,
  gateway: { rpc: vi.fn(), identity: vi.fn(), verifyEmail: vi.fn(), anonymous: vi.fn(), signOut: vi.fn() },
}));

class MemStorage implements Storage {
  m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
}
const phone = new MemStorage();
const laptop = new MemStorage();
const use = (storage: MemStorage) => Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
const FAMILY = '60000000-0000-4000-a000-000000000001';
const OTHER = '60000000-0000-4000-a000-000000000002';
const OWNER = '60000000-0000-4000-a000-000000000003';
const DEVICE = '60000000-0000-4000-a000-000000000004';
const CODE = 'ABCD0123ABCD4567ABCD';

const row = (data = store.emptyData(), version = 1) => ({ data: toRemote(data), version });
const rpc = vi.mocked(gateway.rpc);
const bind = (familyId = FAMILY) => { localStorage.setItem(CONNECTION_KEY, JSON.stringify({ familyId, role: 'owner', deviceId: OWNER, lastSync: 0 })); };

function fakeServer() {
  const rows = new Map<string, ReturnType<typeof row>>();
  const active = new Map<Storage, string>();
  const identities = new Map<Storage, 'owner' | 'device'>();
  vi.mocked(gateway.verifyEmail).mockImplementation(async () => { identities.set(localStorage, 'owner'); });
  vi.mocked(gateway.anonymous).mockImplementation(async () => { identities.set(localStorage, 'device'); });
  vi.mocked(gateway.identity).mockImplementation(async () => identities.get(localStorage) ?? null);
  vi.mocked(gateway.signOut).mockImplementation(async () => { identities.delete(localStorage); });
  rpc.mockImplementation(async (name, args = {}) => {
    const bound = active.get(localStorage);
    const id = bound ?? FAMILY;
    const binding = { familyId: id, deviceId: identities.get(localStorage) === 'owner' ? OWNER : DEVICE, role: identities.get(localStorage) };
    const found = rows.get(String(args.p_family));
    if (name === 'open') {
      const created = !rows.has(FAMILY);
      if (created && args.p_create !== true) return { state: 'missing' };
      if (created) rows.set(FAMILY, { data: (args.p_data ?? row().data) as ReturnType<typeof toRemote>, version: 1 });
      active.set(localStorage, FAMILY);
      return { ...binding, created };
    }
    if (name === 'redeem') {
      if (!rows.has(FAMILY) || args.p_code !== CODE || bound) return { state: 'unavailable' };
      active.set(localStorage, FAMILY);
      return binding;
    }
    if (name === 'context') return bound ? binding : null;
    if (name === 'get') return found ? structuredClone(found) : null;
    if (name === 'put') {
      if (!found || found.version !== args.p_version) return { ok: false };
      rows.set(String(args.p_family), { data: args.p_data as ReturnType<typeof toRemote>, version: found.version + 1 });
      return { ok: true, version: found.version + 1 };
    }
    if (name === 'disconnect') return active.delete(localStorage);
    return null;
  });
  return { rows };
}

const prof = (name: string, over: Partial<store.Profile> = {}): store.Profile => ({
  id: store.newId(), name, jersey: '', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1, ...over,
});
const add = (name: string) => store.update((data) => store.upsertProfile(data, prof(name)));
const names = () => store.load().data.profiles.map((p) => p.name).sort();
const open = (seed = true) => openOwner('veli@example.test', '123456', 'Telefon', true, seed);
const join = () => joinFamily(CODE, 'Tablet');

beforeEach(() => {
  phone.clear();
  laptop.clear();
  use(phone);
  vi.resetAllMocks();
  connectionChanged();
});


describe('aile daveti', () => {
  it('20 onaltılık karakteri gruplar, kalıcı eski kodu ve hatalı karakterleri reddeder', () => {
    expect(isValidCode(CODE)).toBe(true);
    expect(formatCode(CODE)).toMatch(/^(?:[A-F0-9]{4}-){4}[A-F0-9]{4}$/);
    expect(normalizeCode(formatCode(CODE).toLowerCase())).toBe(CODE);
    expect(isValidCode('ABCD-EFGH-JKLM')).toBe(false);
    expect(isValidCode(CODE + '!')).toBe(false);
  });
});

it('aile doğrulama migration’ı güncel uygulama şemalarından üretilen sözleşmeyi kullanır', () => {
  const migration = readFileSync(new URL('../../supabase/migrations/20261203000100_validate_family_payload.sql', import.meta.url), 'utf8');
  const schema = /\$schema\$\s*([\s\S]*?)\s*\$schema\$/.exec(migration)?.[1];
  expect(schema).toBeDefined();
  expect(JSON.parse(schema!)).toEqual(familyDataSchema);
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
  it('eşzamanlı kayıtlar cihaz sırasına göre sürekli farklı sürümler üretmez', () => {
    const p = prof('A Test Oyuncusu');
    const a = store.upsertProfile(store.upsertProfile(base(), { ...p, position: 2 }, true, 10), prof('A cihazı'), false, 11);
    const b = store.upsertProfile(store.upsertProfile(base(), { ...p, position: 5 }, true, 10), prof('B cihazı'), false, 11);
    expect(sameRemote(toRemote(mergeData(a, toRemote(b))), toRemote(mergeData(b, toRemote(a))))).toBe(true);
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
  it('bağlı cihazın yanlış aileye geçişini engeller ve önceki bağlantıyı korur', async () => {
    fakeServer();
    add('Önceki aile');
    await open();
    rpc.mockClear();
    await expect(join()).rejects.toMatchObject({ kind: 'linked' });
    expect(familyConnection()?.familyId).toBe(FAMILY);
    expect(names()).toEqual(['Önceki aile']);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('eski kalıcı bağlantıyı sunucuya göndermez ve başarısız davette yerel veriyi korur', async () => {
    fakeServer();
    const legacy = 'SYNTHETIC001';
    phone.setItem(store.PREFIX + 'sync.v1', JSON.stringify({ code: legacy, lastSync: 1 }));
    add('Çevrimdışı oyuncu');
    expect(await syncNow()).toBe(false);
    await expect(join()).rejects.toMatchObject({ kind: 'unavailable' });
    expect(familyConnection()).toBeNull();
    expect(names()).toEqual(['Çevrimdışı oyuncu']);
    expect(JSON.stringify(rpc.mock.calls)).not.toContain(legacy);
  });

  it('aileden ayrıldıktan sonra geciken yanıt bağlantıyı geri yüklemez', async () => {
    fakeServer();
    add('Yerel kayıt');
    await open();
    let finish!: (value: unknown) => void;
    rpc.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const job = syncNow();
    await vi.waitFor(() => expect(finish).toBeDefined());
    const leaving = leaveFamily();
    finish(row(store.upsertProfile(store.emptyData(), prof('Geciken kayıt'))));
    await job;
    expect(await leaving).toBe(true);
    expect(familyConnection()).toBeNull();
    expect(names()).toEqual(['Yerel kayıt']);
  });

  it('başka sekme bağlantıyı değiştirdiyse önceki sunucu cevabını uygulamaz', async () => {
    fakeServer();
    add('Yerel kayıt');
    await open();
    let finish!: (value: unknown) => void;
    rpc.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const job = syncNow();
    await vi.waitFor(() => expect(finish).toBeDefined());
    bind(OTHER);
    store.update(() => ({ ...store.upsertProfile(store.emptyData(), prof('Diğer aile')), familyScope: OTHER }));
    finish(row(store.upsertProfile(store.emptyData(), prof('Geciken kayıt'))));
    expect(await job).toBe(false);
    expect(familyConnection()?.familyId).toBe(OTHER);
    expect(names()).toEqual(['Diğer aile']);
  });

  it('telefonda açılan profil bilgisayarda görünür ve ters yönde de çalışır', async () => {
    fakeServer();
    const player = prof('A Test Oyuncusu');
    store.update((d) => store.upsertProfile(d, player));
    await open();
    use(laptop);
    await join();
    expect(familyConnection()?.familyId).toBe(FAMILY);
    expect(names()).toEqual(['A Test Oyuncusu']);
    const other = prof('Baba');
    store.update((d) => store.recordGame(store.upsertProfile(d, other), other.id, 'hakem-ol', 7));
    expect(await syncNow()).toBe(true);
    use(phone);
    await syncNow();
    expect(names()).toEqual(['A Test Oyuncusu', 'Baba']);
    expect(store.load().data.activeId).toBe(player.id);
    expect(store.load().data.games[other.id]!['hakem-ol']!.best).toBe(7);
  });

  it('gerçek yazma sürümü çakışınca yeniden okur ve iki değişikliği birleştirir', async () => {
    const { rows } = fakeServer();
    add('A Test Oyuncusu');
    await open();
    add('Baba');
    const get = rpc.getMockImplementation()!;
    let conflict = false;
    rpc.mockImplementation(async (name, values, signal) => {
      if (name === 'put' && !conflict) {
        conflict = true;
        const previous = rows.get(FAMILY)!;
        rows.set(FAMILY, row(store.upsertProfile({ ...store.emptyData(), ...previous.data }, prof('Dede')), previous.version + 1));
      }
      return await get(name, values, signal);
    });
    expect(await syncNow()).toBe(true);
    expect(conflict).toBe(true);
    expect(names()).toEqual(['A Test Oyuncusu', 'Baba', 'Dede']);
    expect(rows.get(FAMILY)?.data.profiles.map((p) => p.name).sort()).toEqual(names());
  });

  it('istek devam ederken yapılan yerel düzenlemeyi de korur', async () => {
    fakeServer();
    add('A Test Oyuncusu');
    await open();
    add('Baba');
    const handler = rpc.getMockImplementation()!;
    let modified = false;
    rpc.mockImplementation(async (name, values, signal) => {
      if (name === 'put' && !modified) { modified = true; add('Dede'); }
      return await handler(name, values, signal);
    });
    expect(await syncNow()).toBe(true);
    expect(names()).toEqual(['A Test Oyuncusu', 'Baba', 'Dede']);
  });

  it('katılan cihazdaki eski kayıtları geçiş yedeğinde tutar ve yeni aileye göndermez', async () => {
    fakeServer();
    add('A Test Oyuncusu');
    await open();
    use(laptop);
    add('Önceki aile');
    const oldRaw = laptop.getItem(store.PREFIX + store.DATA_KEY);
    await join();
    expect(names()).toEqual(['A Test Oyuncusu']);
    const archive = store.listBackups().find((backup) => backup.key.startsWith('family.'));
    expect(archive?.profiles).toBe(1);
    expect(laptop.getItem(store.PREFIX + 'backup.' + archive?.key)).toContain(JSON.stringify(oldRaw));
    rpc.mockClear();
    await syncNow();
    expect(rpc.mock.calls.map(([name]) => name)).not.toContain('put');
  });

  it('bağlantı kurulmuşken arşiv yazılamazsa veriyi korur ve işlem tamamlanabilir', async () => {
    fakeServer();
    add('A Test Oyuncusu');
    await open();
    use(laptop);
    add('Yerel oyuncu');
    const set = laptop.setItem.bind(laptop);
    const blocked = vi.spyOn(laptop, 'setItem').mockImplementation((key, value) => {
      if (key.startsWith(store.PREFIX + 'backup.family.')) throw Error('quota');
      set(key, value);
    });
    try {
      await expect(join()).rejects.toMatchObject({ kind: 'storage' });
      expect(names()).toEqual(['Yerel oyuncu']);
      expect(familyConnection()).toBeNull();
    } finally { blocked.mockRestore(); }
    await resumeFamily();
    expect(names()).toEqual(['A Test Oyuncusu']);
  });

  it('sunucuya ulaşılamazsa yerel veri ve bağlantı bozulmaz', async () => {
    fakeServer();
    add('A Test Oyuncusu');
    await open();
    rpc.mockRejectedValueOnce(new FamilyError('network'));
    expect(await syncNow()).toBe(false);
    expect(names()).toEqual(['A Test Oyuncusu']);
    expect(familyConnection()?.familyId).toBe(FAMILY);
  });

  it('sunucu erişimi kaldırınca denemeyi durdurur, yerel kayıt kalır', async () => {
    fakeServer();
    add('A Test Oyuncusu');
    await open();
    rpc.mockClear().mockRejectedValueOnce(new FamilyError('access'));
    expect(await syncNow()).toBe(false);
    expect(getStatus()).toBe('revoked');
    expect(await syncNow()).toBe(false);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(names()).toEqual(['A Test Oyuncusu']);
  });

  it('yerel kapsamı farklı yedeğin içeriğini otomatik olarak göndermez', async () => {
    fakeServer();
    await open(false);
    store.update((d) => ({ ...store.upsertProfile(d, prof('Farklı aile')), familyScope: OTHER }));
    rpc.mockClear();
    expect(await syncNow()).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
    expect(names()).toEqual(['Farklı aile']);
  });

  it('kişisel yedek aile, cihaz ve davet bilgisi taşımaz', async () => {
    fakeServer();
    add('A Test Oyuncusu');
    await open();
    const json = exportBackup(store.load().data);
    for (const secret of [FAMILY, OWNER, CODE, 'familyScope']) expect(json).not.toContain(secret);
  });

  it('bir yedeğe dönüş öbür cihazlara da yayılır (sonradan eklenen silinir, yedekteki geri gelir)', () => {
    const player = prof('A Test Oyuncusu');
    const other = prof('Baba');
    const backup = store.upsertProfile(store.emptyData(), player, true, 10);
    const otherDevice = store.upsertProfile(store.removeProfile(backup, player.id, 20), other, true, 30);
    const restored = store.replaceWith(otherDevice, backup, 40);
    expect(restored.profiles.map((p) => p.name)).toEqual(['A Test Oyuncusu']);
    expect(mergeData(otherDevice, toRemote(restored)).profiles.map((p) => p.name)).toEqual(['A Test Oyuncusu']);
  });

  it('eski bozuk sunucu kaydını güvenli yerel kopyadan ayırır ve geçerli yedeği yükler', async () => {
    const { rows } = fakeServer();
    add('Cihazdaki oyuncu');
    await open();
    const initial = store.load().data;
    const backup = row(store.upsertProfile(store.emptyData(), prof('Yedekteki oyuncu'))).data;
    const handle = rpc.getMockImplementation()!;
    let repaired = false;
    rpc.mockImplementation(async (name, args, signal) => {
      if (name === 'get_backup') return backup;
      if (name === 'get' && !repaired) return { version: 1, data: { ...row().data, profiles: [null] } };
      if (name === 'put') {
        expect(args?.p_version).toBe(1);
        repaired = true;
      }
      return await handle(name, args, signal);
    });
    expect(await syncNow()).toBe(false);
    expect(getStatus()).toBe('invalid');
    expect(store.load().data).toEqual(initial);
    expect(await restoreServerBackup('2026-12-02')).toBe(true);
    expect(rows.get(FAMILY)?.data.profiles.map((p) => p.name)).toEqual(['Yedekteki oyuncu']);
    expect(names()).toEqual(['Yedekteki oyuncu']);
    expect(store.listBackups()).toContainEqual(expect.objectContaining({ key: 'safety', profiles: 1 }));
    expect(await syncNow()).toBe(true);
  });

  it('uzak sürüm değiştiğinde seçilen yedek diskteki aile kaydının üzerine yazmaz', async () => {
    fakeServer();
    add('Son yerel kayıt');
    await open();
    const initial = store.load().data;
    const handle = rpc.getMockImplementation()!;
    rpc.mockImplementation(async (name, args, signal) => {
      if (name === 'get_backup') return row().data;
      if (name === 'put') return { ok: false };
      return await handle(name, args, signal);
    });
    await expect(restoreServerBackup('2026-12-02')).rejects.toMatchObject({ kind: 'conflict' });
    expect(store.load().data).toEqual(initial);
  });

  it('veli yeni cihazdan bozuk aileyle karşılaştığında yedek kurtarmaya erişir', async () => {
    fakeServer();
    await open();
    use(laptop);
    add('Başka bir yerel oyuncu');
    const handle = rpc.getMockImplementation()!;
    rpc.mockImplementation(async (name, args, signal) => name === 'get'
      ? { version: 1, data: { ...row().data, profiles: [null] } }
      : await handle(name, args, signal));
    await openOwner('veli@example.test', '123456', 'Yeni cihaz', false, false);
    expect(familyConnection()).toMatchObject({ familyId: FAMILY, role: 'owner' });
    expect(getStatus()).toBe('invalid');
    expect(store.listBackups().some((backup) => backup.key.startsWith('family.') && backup.profiles === 1)).toBe(true);
    rpc.mockClear();
    expect(await syncNow()).toBe(false);
    expect(rpc).not.toHaveBeenCalledWith('put', expect.anything(), expect.anything());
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
