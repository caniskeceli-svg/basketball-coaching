import { useEffect, useRef } from 'react';
import { sfx } from './sfx';
import { tDyn } from '../i18n';
import type { GameModule, GameOutcome, HudItem, Input } from './types';

const STEP = 1 / 60;

/**
 * Bir Game SDK oyununu tuvalde çalıştırır: sabit adımlı döngü, klavye ve dokunmatik düğmeler,
 * işaretçi, ses işaretleri. `paused` iken mantık ilerlemez ve aktif süre sayılmaz.
 */
export function Stage<S>({ module, state, paused, onEnd, onHud, onActive, ariaLabel, players = 1 }: {
  module: GameModule<S>;
  state: S;
  paused: boolean;
  onEnd: (o: GameOutcome) => void;
  onHud: (items: HudItem[]) => void;
  /** Gerçekten oynanan (görünür, duraklatılmamış) saniyeler. */
  onActive: (seconds: number) => void;
  ariaLabel: string;
  players?: 1 | 2;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const held = useRef(new Set<string>());
  const pressed = useRef(new Set<string>());
  const pointer = useRef<Input['pointer']>(null);
  const tapped = useRef(false);
  const released = useRef(false);
  const ended = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const { logic, buttons } = module;

  // Klavye
  useEffect(() => {
    const map = new Map<string, string>();
    for (const b of buttons) if ((b.player ?? 1) === 1 || players === 2) for (const k of b.keys) map.set(k.toLowerCase(), b.action);
    const down = (e: KeyboardEvent) => {
      const a = map.get(e.key.toLowerCase());
      if (!a) return;
      e.preventDefault();
      sfx.unlock();
      if (!held.current.has(a)) pressed.current.add(a);
      held.current.add(a);
    };
    const up = (e: KeyboardEvent) => {
      const a = map.get(e.key.toLowerCase());
      if (a) held.current.delete(a);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    const clear = () => held.current.clear();
    window.addEventListener('blur', clear);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); };
  }, [buttons, players]);

  // Döngü
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    let acc = 0;
    let hudAt = 0;
    const ctx = canvas.current?.getContext('2d');
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const visible = typeof document === 'undefined' || !document.hidden;
      if (!pausedRef.current && visible && !ended.current) {
        acc += dt;
        onActive(dt);
        while (acc >= STEP) {
          const input: Input = {
            held: held.current,
            pressed: pressed.current,
            pointer: pointer.current ? { ...pointer.current, tapped: tapped.current, released: released.current } : null,
          };
          logic.step(state, input, STEP);
          pressed.current = new Set();
          tapped.current = false;
          released.current = false;
          acc -= STEP;
          for (const c of logic.cues(state)) sfx.play(c);
          const out = logic.over(state);
          if (out && !ended.current) {
            ended.current = true;
            window.setTimeout(() => onEnd(out), 900);
            break;
          }
        }
      }
      if (ctx) {
        ctx.save();
        ctx.clearRect(0, 0, logic.width, logic.height);
        logic.draw(ctx, state);
        ctx.restore();
      }
      if (now - hudAt > 150) { hudAt = now; onHud(logic.hud(state)); }
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
    // Durum nesnesi oyun başına sabit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  /** Bırakılmış işaretçide tarayıcı hata fırlatır; yakalama yalnızca bir kolaylıktır. */
  const capture = (e: React.PointerEvent<Element>) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* işaretçi yok */ } };
  const toLogical = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * logic.width, y: ((e.clientY - r.top) / r.height) * logic.height };
  };

  const press = (action: string, on: boolean) => {
    sfx.unlock();
    if (on) { if (!held.current.has(action)) pressed.current.add(action); held.current.add(action); }
    else held.current.delete(action);
  };

  const p1 = buttons.filter((b) => (b.player ?? 1) === 1);
  const p2 = players === 2 ? buttons.filter((b) => b.player === 2) : [];
  const base = (action: string) => action.replace(/^p[12](?=.)/, '');
  const DIRS = ['up', 'left', 'right', 'down'];
  const btn = (b: (typeof buttons)[number]) => (
    <button key={b.action} type="button" className={`gc-btn gc-btn-${base(b.action)}`} aria-label={tDyn(`gc.action.${base(b.action)}`)}
      onPointerDown={(e) => { e.preventDefault(); capture(e); press(b.action, true); }}
      onPointerUp={() => press(b.action, false)} onPointerCancel={() => press(b.action, false)} onLostPointerCapture={() => press(b.action, false)}
      onContextMenu={(e) => e.preventDefault()}>
      {b.label}
    </button>
  );
  const pad = (list: typeof buttons, side: string) => {
    if (list.length === 0) return null;
    const dirs = list.filter((b) => DIRS.includes(base(b.action)));
    const acts = list.filter((b) => !DIRS.includes(base(b.action)));
    return (
      <div className={`gc-pad gc-pad-${side}`}>
        {dirs.length > 0 && <div className={`gc-dpad${dirs.length <= 2 ? ' gc-dpad-row' : ''}`}>{dirs.map(btn)}</div>}
        {acts.length > 0 && <div className="gc-actions">{acts.map(btn)}</div>}
      </div>
    );
  };

  return (
    <div className="gc-stage">
      <canvas
        ref={canvas}
        width={logic.width}
        height={logic.height}
        className="gc-canvas"
        role="img"
        aria-label={ariaLabel}
        style={{ aspectRatio: `${logic.width} / ${logic.height}` }}
        onPointerDown={(e) => {
          if (!module.pointer) return;
          e.preventDefault();
          sfx.unlock();
          capture(e);
          pointer.current = { ...toLogical(e), down: true, tapped: false, released: false };
          tapped.current = true;
        }}
        onPointerMove={(e) => { if (module.pointer && pointer.current) pointer.current = { ...pointer.current, ...toLogical(e) }; }}
        onPointerUp={(e) => { if (module.pointer && pointer.current) { pointer.current = { ...pointer.current, ...toLogical(e), down: false }; released.current = true; } }}
      />
      {(p1.length > 0 || p2.length > 0) && (
        <div className="gc-pads">
          {pad(p1, 'p1')}
          {pad(p2, 'p2')}
        </div>
      )}
    </div>
  );
}
