import { describe, expect, it } from 'vitest';
import { simulate } from './branch';
import type { SceneFrame } from './scene';

const frame = (players: SceneFrame['players'], holder = 'O1'): SceneFrame => ({ court: 'half', players, ball: players[holder as 'O1'] ?? null, holder: holder as 'O1' });
const base = { O1: { x: 7.5, y: 9 }, O2: { x: 12.9, y: 6.4 }, O3: { x: 2.1, y: 6.4 }, D1: { x: 7.5, y: 8 } };

describe('karar dalları sahneden hesaplanır', () => {
  it('kapalı pas yolu → pas arası; açık → pas yerine ulaşır (aynı eylem, farklı diziliş)', () => {
    const closed = frame({ ...base, D3: { x: 3.4, y: 7.0 }, D2: { x: 10.6, y: 5.0 } });
    expect(simulate(closed, [{ do: 'pass', from: 'O1', to: 'O3' }]).outcomes).toEqual(['intercepted']);
    expect(simulate(closed, [{ do: 'pass', from: 'O1', to: 'O2' }]).outcomes).toEqual(['completed']);
    const openLeft = frame({ ...base, D3: { x: 3.4, y: 4.6 }, D2: { x: 10.6, y: 5.0 } });
    expect(simulate(openLeft, [{ do: 'pass', from: 'O1', to: 'O3' }]).outcomes).toEqual(['completed']);
  });
  it('pas arasında top savunmacıya geçer ve sonraki eylemler oynanmaz', () => {
    const r = simulate(frame({ ...base, D3: { x: 3.4, y: 7.0 } }), [{ do: 'pass', from: 'O1', to: 'O3' }, { do: 'move', who: 'O1', to: { x: 7, y: 3 } }]);
    expect(r.steps).toHaveLength(1);
    expect(r.steps[0]!.ball).toBe('D3');
    expect(r.verdict).toBe('bad');
  });
  it('arkadaşının dibine koşmak alanı daraltır, boş alana koşmak açar', () => {
    const f = frame({ ...base, O4: { x: 0.8, y: 1.4 } });
    expect(simulate(f, [{ do: 'move', who: 'O3', to: { x: 1.4, y: 2.2 } }]).outcomes).toEqual(['clogged']);
    expect(simulate(f, [{ do: 'move', who: 'O3', to: { x: 2.4, y: 7.0 } }]).outcomes).toEqual(['spaced']);
  });
  it('gereksiz yardım: adamı boş kalır ve pası alır; gerçek yardım: top süreni durdurur', () => {
    // Top süren 1, savunmacısı önünde (geçilmemiş): 3'ün savunmacısının yardıma gitmesi gereksiz.
    const notBeaten = frame({ O1: { x: 7.5, y: 6.5 }, D1: { x: 7.5, y: 5.6 }, O3: { x: 2.1, y: 6.4 }, D3: { x: 3.4, y: 5.4 } });
    expect(simulate(notBeaten, [{ do: 'help', who: 'D3', to: { x: 6.4, y: 4.6 } }]).outcomes).toEqual(['manOpen']);
    // Top süren savunmacısını geçmiş (savunmacı arkada kalmış): yardım doğru.
    const beaten = frame({ O1: { x: 7.0, y: 4.0 }, D1: { x: 7.6, y: 6.2 }, O3: { x: 2.1, y: 6.4 }, D3: { x: 3.4, y: 5.4 } });
    expect(simulate(beaten, [{ do: 'help', who: 'D3', to: { x: 6.4, y: 3.2 } }]).outcomes).toEqual(['helpStops']);
  });
  it('şut: rakip dibindeyse zor şut, boşsa rahat şut', () => {
    expect(simulate(frame({ O1: { x: 7.5, y: 9 }, D1: { x: 7.5, y: 8.2 } }), [{ do: 'shoot', who: 'O1' }]).outcomes).toEqual(['contested']);
    expect(simulate(frame({ O1: { x: 7.5, y: 9 }, D1: { x: 7.5, y: 5 } }), [{ do: 'shoot', who: 'O1' }]).outcomes).toEqual(['openShot']);
  });
  it('sürüş: yolda yardımcı varsa kapanır', () => {
    const f = frame({ O1: { x: 7.5, y: 9 }, D1: { x: 7.5, y: 9.9 }, O5: { x: 10.3, y: 2.4 }, D5: { x: 7.6, y: 4.2 } });
    expect(simulate(f, [{ do: 'drive', who: 'O1', to: { x: 7.5, y: 2.5 } }]).outcomes).toEqual(['blocked']);
    const g = frame({ O1: { x: 7.5, y: 9 }, D1: { x: 7.5, y: 9.9 }, O5: { x: 13, y: 2.4 }, D5: { x: 12, y: 3 } });
    expect(simulate(g, [{ do: 'drive', who: 'O1', to: { x: 7.5, y: 2.5 } }]).outcomes).toEqual(['laneOpen']);
  });
});
