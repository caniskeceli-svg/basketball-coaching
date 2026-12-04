/**
 * Hazır oyunları yazmak için küçük yardımcılar. Çıktı src/plays/*.json dosyalarıdır;
 * uygulama bu betiği değil JSON'ları kullanır. Kullanım: npx vite-node scripts/build-plays.ts
 * Savunma "auto" ise kural motoruyla yerleştirilir, istenen oyuncular elle değiştirilebilir.
 */
import { writeFileSync } from 'node:fs';
import { placeManToMan } from '../src/engine/manToMan';
import { DEFENSE_IDS, OFFENSE_IDS, builtinPlaySchema, type Arrow, type OffenseId, type DefenseId, type PlayerId, type Play, type LocalizedText } from '../src/plays/schema';

/** İki dilli metin. */
export const T = (tr: string, en: string): LocalizedText => ({ tr, en });

export type P = { x: number; y: number };
export const p = (x: number, y: number): P => ({ x, y });
type O = OffenseId;
type D = DefenseId;

export type StepDef = {
  o?: Partial<Record<O, P>>;
  d?: Partial<Record<D, P>>;
  /** Savunmayı kural motoruyla yeniden yerleştir (varsayılan: yarım sahada evet). */
  auto?: boolean;
  ball: PlayerId | P | null;
  arrows?: Arrow[];
  text: LocalizedText;
  focus?: Partial<Record<'1' | '2' | '3' | '4' | '5' | 'D1' | 'D2' | 'D3' | 'D4' | 'D5', LocalizedText>>;
};

export type Meta = Omit<Play, 'steps' | 'team'> & { team?: Play['team']; defense: 'auto' | 'manual' | 'none' };

const r1 = (v: number) => Math.round(v * 10) / 10;
const rp = (q: P): P => ({ x: r1(q.x), y: r1(q.y) });

export function build(file: string, meta: Meta, defs: StepDef[]): void {
  let off = {} as Record<O, P>;
  let def = {} as Partial<Record<D, P>>;
  let lastHolder: O = 'O1';
  const steps = defs.map((s) => {
    off = { ...off, ...(s.o ?? {}) } as Record<O, P>;
    if (typeof s.ball === 'string' && s.ball.startsWith('O')) lastHolder = s.ball as O;
    if (meta.defense !== 'none') {
      const auto = s.auto ?? meta.defense === 'auto';
      if (auto) {
        const placed = placeManToMan({ offense: off, ball: lastHolder });
        def = Object.fromEntries(DEFENSE_IDS.map((d) => [d, placed[d].pos]));
      }
      def = { ...def, ...(s.d ?? {}) };
    }
    const players: Record<string, P> = {};
    for (const o of OFFENSE_IDS) players[o] = rp(off[o]);
    if (meta.defense !== 'none') for (const d of DEFENSE_IDS) players[d] = rp(def[d]!);
    return {
      players,
      ball: s.ball && typeof s.ball === 'object' ? rp(s.ball) : s.ball,
      arrows: s.arrows ?? [],
      text: s.text,
      ...(s.focus ? { focusNote: s.focus } : {}),
    };
  });
  const { defense: _d, ...rest } = meta;
  const play = builtinPlaySchema.parse({ team: 'offense', ...rest, steps });
  writeFileSync(new URL(`../src/plays/${file}.json`, import.meta.url), JSON.stringify(play, null, 2) + '\n');
}

export const cut = (from: PlayerId, order?: number, via?: P[]): Arrow => ({ type: 'cut', from, ...(order ? { order } : {}), ...(via ? { via } : {}) });
export const dribble = (from: PlayerId, order?: number, via?: P[]): Arrow => ({ type: 'dribble', from, ...(order ? { order } : {}), ...(via ? { via } : {}) });
export const screen = (from: PlayerId, order?: number): Arrow => ({ type: 'screen', from, ...(order ? { order } : {}) });
export const pass = (from: PlayerId, to: PlayerId, order?: number): Arrow => ({ type: 'pass', from, to, ...(order ? { order } : {}) });

export const RIM = p(7.5, 1.6);
export const BASE = { O1: p(7.5, 9), O2: p(12.9, 6.4), O3: p(2.1, 6.4), O4: p(0.8, 1.4), O5: p(10.3, 2.4) };
