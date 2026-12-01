import { describe, expect, it } from 'vitest';
import { dist, sub, type Point } from '../../lib/geom';
import { BASKET, CHECK_SPOT, NO_INPUT, byId, coachSummary, createMatch, holderOf, step, suggestedSpot, type Input, type MatchState } from './index';
import { nearestOpponentDist } from './ai';

const run = (s: MatchState, seconds: number, input: (s: MatchState) => Input = () => NO_INPUT) => {
  const n = Math.round(seconds * 60);
  for (let i = 0; i < n && s.phase !== 'ended'; i++) {
    step(s, input(s));
    // Koç "dur ve öğret" anında oyunu durdurur; testte "Devam"a basılmış sayılır.
    if (s.teach) s.teach = null;
  }
  return s;
};

/** Basit kullanıcı botu: önerilen yere gider; topu alınca boşsa şut, değilse pas. */
function bot(s: MatchState): Input {
  const me = s.players.find((p) => p.human)!;
  const h = holderOf(s);
  const target: Point | null = h?.id === me.id ? BASKET : suggestedSpot(s, me) ?? (s.ball.kind !== 'held' ? s.ballPos : null);
  const move = target ? sub(target, me.pos) : { x: 0, y: 0 };
  const m = Math.hypot(move.x, move.y);
  const dir = m > 0.3 ? { x: move.x / m, y: move.y / m } : { x: 0, y: 0 };
  const hasBall = h?.id === me.id && (s.phase === 'live' || s.phase === 'freethrow');
  const open = nearestOpponentDist(s, me) > 2;
  return {
    move: dir,
    shoot: hasBall && me.holdTime > 0.6 && (open || dist(me.pos, BASKET) < 1.6),
    pass: hasBall && me.holdTime > 1.4,
    steal: !hasBall && s.possession !== me.team && Math.floor(s.time * 4) % 4 === 0,
    sprint: false,
  };
}

describe('maç motoru (2v2 yarım saha)', () => {
  it('başlangıç: 4 oyuncu, top kullanıcıda, tepeden check', () => {
    const s = createMatch({ format: '2v2', seed: 3 });
    expect(s.players).toHaveLength(4);
    expect(s.phase).toBe('check');
    expect(holderOf(s)?.id).toBe('h1');
    expect(dist(byId(s, 'h1').pos, CHECK_SPOT)).toBeLessThan(0.01);
    // Savunmacı adamıyla pota arasında.
    const d = byId(s, 'a1');
    expect(dist(d.pos, BASKET)).toBeLessThan(dist(byId(s, 'h1').pos, BASKET));
  });

  it('1v1 ve 3v3 de kurulur', () => {
    expect(createMatch({ format: '1v1' }).players).toHaveLength(2);
    expect(createMatch({ format: '3v3' }).players).toHaveLength(6);
  });

  it('aynı tohum ve aynı girdi aynı maçı üretir', () => {
    const a = run(createMatch({ seed: 9 }), 90, bot);
    const b = run(createMatch({ seed: 9 }), 90, bot);
    expect(a.score).toEqual(b.score);
    expect(a.events.length).toBe(b.events.length);
  });

  it('kullanıcı hareket eder, pas verir; top arkadaşa ulaşır ya da çalınır', () => {
    const s = createMatch({ seed: 4 });
    run(s, 1.3);
    expect(s.phase).toBe('live');
    const x0 = byId(s, 'h1').pos.x;
    run(s, 0.5, () => ({ ...NO_INPUT, move: { x: 1, y: 0 } }));
    expect(byId(s, 'h1').pos.x).toBeGreaterThan(x0 + 1);
    step(s, { ...NO_INPUT, pass: true });
    expect(s.ball.kind).toBe('pass');
    expect(s.stats.h1.passes).toBe(1);
    run(s, 1.2);
    const after = s.ball.kind === 'held' ? s.ball.holder : s.possession;
    expect(['h2', 'away', 'home']).toContain(after);
  });

  it('şut: deneme sayılır, sayı olursa skor ve top değişir', () => {
    for (let seed = 1; seed < 30; seed++) {
      const s = createMatch({ seed });
      run(s, 1.3);
      // Potanın dibine sür ve at.
      run(s, 2.2, (st) => ({ ...NO_INPUT, move: sub(BASKET, byId(st, 'h1').pos) }));
      if (holderOf(s)?.id !== 'h1') continue;
      step(s, { ...NO_INPUT, shoot: true });
      expect(s.stats.h1.fga).toBe(1);
      run(s, 1.5);
      if (s.score.home > 0) {
        expect(s.score.home).toBe(2);
        expect(s.possession).toBe('away');
        run(s, 1.5);
        expect(holderOf(s)?.team).toBe('away');
        return;
      }
    }
    throw new Error('hiç sayı olmadı');
  });

  it('tam maç biter; istatistikler skorla tutarlı', () => {
    for (const seed of [2, 5, 8]) {
      const s = run(createMatch({ seed }), 300, bot);
      expect(s.phase).toBe('ended');
      for (const team of ['home', 'away'] as const) {
        const pts = s.players.filter((p) => p.team === team).reduce((a, p) => a + s.stats[p.id].pts, 0);
        expect(pts).toBe(s.score[team]);
      }
      for (const p of s.players) expect(s.stats[p.id].fgm).toBeLessThanOrEqual(s.stats[p.id].fga);
      expect(s.score.home + s.score.away).toBeGreaterThan(0);
      // Herkes sahada kaldı.
      for (const p of s.players) {
        expect(p.pos.x).toBeGreaterThanOrEqual(0);
        expect(p.pos.y).toBeLessThanOrEqual(14);
      }
    }
  });

  it('yapay zekâ rastgele dolaşmaz: savunmacılar adamıyla pota arasında kalır, hücumcular boşluk bırakır', () => {
    const s = createMatch({ seed: 11 });
    let between = 0;
    let spaced = 0;
    let samples = 0;
    run(s, 60, (st) => {
      if (st.phase === 'live' && st.ball.kind === 'held') {
        samples++;
        const h = holderOf(st)!;
        const guard = st.players.find((p) => p.matchup === h.id)!;
        if (dist(guard.pos, BASKET) < dist(h.pos, BASKET) + 0.3) between++;
        const mate = st.players.find((p) => p.team === h.team && p.id !== h.id)!;
        if (dist(mate.pos, h.pos) > 3) spaced++;
      }
      return bot(st);
    });
    expect(between / samples).toBeGreaterThan(0.7);
    expect(spaced / samples).toBeGreaterThan(0.6);
  });

  it('sanal koç: arkadaşına yığılınca boşluk ipucu verir; ileri seviyede ekranda göstermez', () => {
    for (const level of ['beginner', 'advanced'] as const) {
      const s = createMatch({ seed: 12, coach: level });
      run(s, 1.3);
      step(s, { ...NO_INPUT, pass: true });
      // Pas verdikten sonra arkadaşının dibine koş ve orada dur.
      run(s, 4, (st) => {
        const mate = byId(st, 'h2');
        const me = byId(st, 'h1');
        const v = sub(mate.pos, me.pos);
        return { ...NO_INPUT, move: Math.hypot(v.x, v.y) > 1 ? v : { x: 0, y: 0 } };
      });
      const keys = s.coachLog.map((t) => t.key);
      if (s.possession === 'home') expect(keys.some((k) => k === 'spacing' || k === 'getOpen')).toBe(true);
      if (level === 'advanced') expect(s.coachTip).toBeNull();
    }
  });

  it('maç sonu koç özeti üretilir', () => {
    const s = run(createMatch({ seed: 2 }), 300, bot);
    const sum = coachSummary(s);
    expect(sum.good.length + sum.work.length).toBeGreaterThan(0);
  });
});

describe('sanal koç önerisi', () => {
  it('başlangıç seviyesinde topsuz hücumda ve savunmada önerilen yer gösterilir', () => {
    const s = createMatch({ seed: 21, coach: 'beginner' });
    run(s, 1.3);
    step(s, { ...NO_INPUT, pass: true });
    run(s, 0.6);
    if (s.possession === 'home' && holderOf(s)?.id === 'h2') expect(s.ghost).not.toBeNull();
    const t = createMatch({ seed: 21, coach: 'intermediate' });
    run(t, 2);
    expect(t.ghost).toBeNull();
  });
});

describe('Faz 1b kuralları ve davranışları', () => {
  it('kurallı oyunda faul ve serbest atış olur; arcade kuralında faul olmaz', () => {
    let fouls = 0;
    let fts = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = run(createMatch({ seed, rules: 'standard', coach: 'advanced' }), 300, bot);
      fouls += s.events.filter((e) => e.kind === 'foul').length;
      fts += s.events.filter((e) => e.kind === 'freeThrow').length;
      const a = run(createMatch({ seed, rules: 'arcade', coach: 'advanced' }), 300, bot);
      expect(a.events.filter((e) => e.kind === 'foul')).toHaveLength(0);
    }
    expect(fouls).toBeGreaterThan(0);
    expect(fts).toBeGreaterThan(0);
  });

  it('top saha dışına çıkınca rakip kenardan oyuna sokar (inbound)', () => {
    const s = createMatch({ seed: 3 });
    run(s, 1.5);
    s.ball = { kind: 'loose', vel: { x: -6, y: 0 }, since: s.time };
    s.ballPos = { x: 0.4, y: 7 };
    s.ballZ = 0.5;
    s.lastTouch = 'home';
    s.players.forEach((p, i) => (p.pos = { x: 9 + i * 0.9, y: 9 }));
    run(s, 0.4);
    expect(s.events.some((e) => e.kind === 'outOfBounds' && e.team === 'away')).toBe(true);
    run(s, 1.2);
    expect(s.phase).toBe('inbound');
    expect(holderOf(s)?.team).toBe('away');
    run(s, 4);
    expect(['live', 'scored', 'check']).toContain(s.phase);
  });

  it('perde çağır: arkadaş gelir, perde kurulur, sonra potaya döner ya da açılır', () => {
    const s = createMatch({ seed: 6, format: '2v2' });
    run(s, 1.4);
    step(s, { ...NO_INPUT, callScreen: true });
    expect(byId(s, 'h2').screen?.state).toBe('move');
    run(s, 4);
    expect(s.events.some((e) => e.kind === 'screen' && e.by === 'h2' && e.for === 'h1')).toBe(true);
  });

  it('yapay zekâ pick and roll oynar (perde olayları oluşur)', () => {
    let screens = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = run(createMatch({ seed, format: '3v3', coach: 'advanced' }), 300, bot);
      screens += s.events.filter((e) => e.kind === 'screen' && e.by.startsWith('a')).length;
    }
    expect(screens).toBeGreaterThan(0);
  });

  it('3v3: rakip takımın üç oyuncusu da topa dokunur', () => {
    const touched = new Set<string>();
    for (const seed of [1, 2, 3]) {
      const s = run(createMatch({ seed, format: '3v3', coach: 'advanced' }), 300, bot);
      for (const p of s.players.filter((q) => q.team === 'away')) if (s.stats[p.id].passes + s.stats[p.id].fga + s.stats[p.id].reb > 0) touched.add(p.id);
    }
    expect(touched).toEqual(new Set(['a1', 'a2', 'a3']));
  });

  it('oyuncu değiştirme açıkken hücumda top kimdeyse kullanıcı onu yönetir', () => {
    const s = createMatch({ seed: 7, switching: true });
    run(s, 1.3);
    step(s, { ...NO_INPUT, pass: true });
    run(s, 1.2);
    if (holderOf(s)?.id === 'h2') expect(byId(s, 'h2').human).toBe(true);
    const off = createMatch({ seed: 7, switching: false });
    run(off, 1.3);
    step(off, { ...NO_INPUT, pass: true });
    run(off, 1.2);
    expect(byId(off, 'h1').human).toBe(true);
  });

  it('başlangıç seviyesinde koç oyunu durdurup öğretir (savunmada adamını kaybedince)', () => {
    const s = createMatch({ seed: 8, coach: 'beginner' });
    // Kullanıcının takımı savunmaya geçsin: topu rakibe ver.
    s.possession = 'away';
    let froze = false;
    for (let i = 0; i < 60 * 40 && !froze; i++) {
      step(s, { ...NO_INPUT, move: { x: -1, y: 1 } });
      if (s.teach) froze = true;
    }
    expect(froze).toBe(true);
    const t = s.time;
    step(s, NO_INPUT);
    expect(s.time).toBe(t); // durdu
  });
});
