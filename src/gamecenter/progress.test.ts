import { describe, expect, it } from 'vitest';
import { emptyData, GAME_IDS, type AppData } from '../state/store';
import { mergeData } from '../sync/merge';
import { applySession, gameStats, isFavorite, mergeServerGames, setFavorite, totalXp, xpFor, achievementsOf, type SessionResult } from './progress';

const PID = 'p1';
const PROFILE: AppData['profiles'][number] = { id: PID, name: 'Deneme Oyuncu', jersey: '7', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1 };
const base = (): AppData => ({ ...emptyData(), profiles: [PROFILE], activeId: PID });
const cats = (id: string) => (id === 'jam-arena' ? ['arcade'] : id === 'horse' ? ['beceri', 'ikiKisilik'] : id === 'bos-alan' ? ['taktik'] : id === 'street-battle' ? ['sokak'] : []);
const sess = (over: Partial<SessionResult> = {}): SessionResult => ({ id: 'u' + Math.random(), outcome: { score: 120, rating: 0.7, won: true }, difficulty: 2, activeSeconds: 60, at: 1000, categories: ['arcade'], ...over });

describe('Game Center ilerleme kaydı', () => {
  it('XP kuralları: kısa oyun XP vermez, zorluk ve performans artırır', () => {
    expect(xpFor({ score: 10, rating: 1 }, 3, 5)).toBe(0);
    expect(xpFor({ score: 10, rating: 0 }, 1, 30)).toBe(5);
    expect(xpFor({ score: 10, rating: 1 }, 3, 30)).toBe(28);
    expect(xpFor({ score: 10, rating: 9 }, 1, 30)).toBe(20);
  });

  it('ilk oturum rekor sayılmaz, sonraki daha yüksek skor rekor olur', () => {
    let d = base();
    const a = applySession(d, PID, 'jam-arena', sess(), cats, 'devA');
    expect(a.record).toBe(false);
    expect(a.newAchievements).toContain('gc-first');
    d = a.data;
    const b = applySession(d, PID, 'jam-arena', sess({ outcome: { score: 200, rating: 0.8 } }), cats, 'devA');
    expect(b.record).toBe(true);
    expect(b.newAchievements).toContain('gc-record');
    const c = applySession(b.data, PID, 'jam-arena', sess({ outcome: { score: 150, rating: 0.8 } }), cats, 'devA');
    expect(c.record).toBe(false);
    const st = gameStats(c.data, PID, 'jam-arena');
    expect(st).toMatchObject({ best: 200, played: 3, seconds: 180, wins: 1 });
    expect(achievementsOf(c.data, PID).has('gc-record')).toBe(true);
  });

  it('iki cihazın sonuçları eşitlemede toplanır; aynı veriyi tekrar birleştirmek çift sayım yapmaz', () => {
    const a = applySession(base(), PID, 'horse', sess({ at: 10 }), cats, 'deva').data;
    const b1 = applySession(base(), PID, 'horse', sess({ at: 20, outcome: { score: 300, rating: 0.9 } }), cats, 'devb').data;
    const b = applySession(b1, PID, 'horse', sess({ at: 30, outcome: { score: 50, rating: 0.2 } }), cats, 'devb').data;
    const m1 = mergeData(a, b);
    const m2 = mergeData(mergeData(m1, b), a);
    for (const m of [m1, m2]) {
      expect(gameStats(m, PID, 'horse')).toMatchObject({ best: 300, played: 3, last: 30 });
      expect(totalXp(m, PID)).toBe(totalXp(a, PID) + totalXp(b, PID));
    }
  });

  it('yeni oyun kimlikleri eski games alanına yazılmaz (eski istemci uyumu)', () => {
    const d = applySession(base(), PID, 'street-battle', sess(), cats, 'deva').data;
    expect(d.games).toEqual({});
    expect(Object.keys(d.progress[PID]!).every((k) => k.startsWith('gc:'))).toBe(true);
  });

  it('eski mini oyun rekorları ve oynama sayıları korunur', () => {
    const legacy = GAME_IDS[0];
    const d = base();
    d.games = { [PID]: { [legacy]: { best: 900, played: 12, last: 5 } } };
    const st = gameStats(d, PID, legacy);
    expect(st).toMatchObject({ best: 900, played: 12 });
    const r = applySession(d, PID, legacy, sess({ outcome: { score: 100, rating: 0.3 } }), cats, 'deva');
    expect(r.record).toBe(false);
    expect(gameStats(r.data, PID, legacy).best).toBe(900);
    // Kabuk önce eski `games` kaydını yazar; rekor kontrolü önceki duruma bakmalı.
    const written: AppData = { ...d, games: { [PID]: { [legacy]: { best: 950, played: 13, last: 6 } } } };
    const r2 = applySession(written, PID, legacy, sess({ outcome: { score: 950, rating: 0.9 } }), cats, 'deva', d);
    expect(r2.record).toBe(true);
    expect(gameStats(r2.data, PID, legacy).played).toBe(13);
  });

  it('kategori ve kaşif başarıları', () => {
    let d = base();
    for (const id of ['jam-arena', 'horse', 'bos-alan', 'street-battle', 'pong']) d = applySession(d, PID, id, sess(), cats, 'deva').data;
    const a = achievementsOf(d, PID);
    expect(a.has('gc-explorer')).toBe(true);
    expect(a.has('gc-allcats')).toBe(true);
  });

  it('favori: son işlem kazanır, cihazlar arası birleşir', () => {
    let d = setFavorite(base(), PID, 'pong', true, 100);
    expect(isFavorite(d, PID, 'pong')).toBe(true);
    const other = setFavorite(d, PID, 'pong', false, 200);
    d = mergeData(d, other);
    expect(isFavorite(d, PID, 'pong')).toBe(false);
    d = setFavorite(d, PID, 'pong', true, 150);
    expect(isFavorite(d, PID, 'pong')).toBe(true);
  });

  it('sunucu geçmişi yalnız yeni oyunları ve geçerli kimlikleri ekler', () => {
    const out = mergeServerGames({ 'gc:b:pong': 5 }, { pong: { best: 3, played: 4, last: 9 }, [GAME_IDS[0]]: { best: 1, played: 1, last: 1 }, 'Kötü Kimlik': { best: 1, played: 1, last: 1 } }, GAME_IDS);
    expect(out).toEqual({ 'gc:b:pong': 5, 'gc:srv:pong': 4, 'gc:l:pong': 9 });
  });
});
