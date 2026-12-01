import { useEffect, useRef, type PointerEvent as RPointerEvent } from 'react';
import type { Input } from './engine';
import { t } from '../i18n';

/** Şut çubuğu: basılı tutma süresi (sn) → güç (0–1). 1 saniyede dolar, sonra dolu kalır. */
export const CHARGE_SECONDS = 1.0;
export const chargeValue = (heldSec: number) => Math.min(1, heldSec / CHARGE_SECONDS);

type Pending = { pass: boolean; steal: boolean; shoot: number | null };

/**
 * Maç girdisi: klavye (oklar/WASD hareket, Boşluk/K şut — basılı tut ve bırak, J/E pas,
 * L/Q top çal, Shift hızlı koşu) ve dokunmatik (joystick + düğmeler) aynı yapıya yazar.
 * read() o karenin girdisini verir; tek seferlik düğmeler okununca temizlenir.
 */
export function useMatchInput(enabled: boolean) {
  const keys = useRef(new Set<string>());
  const stick = useRef({ x: 0, y: 0 });
  const pending = useRef<Pending>({ pass: false, steal: false, shoot: null });
  const chargeStart = useRef<number | null>(null);

  const startCharge = () => {
    if (chargeStart.current === null) chargeStart.current = performance.now();
  };
  const releaseCharge = () => {
    if (chargeStart.current === null) return;
    pending.current.shoot = chargeValue((performance.now() - chargeStart.current) / 1000);
    chargeStart.current = null;
  };

  useEffect(() => {
    if (!enabled) return;
    const held = keys.current;
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (e.repeat) return;
      keys.current.add(k);
      if (k === ' ' || k === 'k') startCharge();
      if (k === 'j' || k === 'e') pending.current.pass = true;
      if (k === 'l' || k === 'q') pending.current.steal = true;
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keys.current.delete(k);
      if (k === ' ' || k === 'k') releaseCharge();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      held.clear();
    };
  }, [enabled]);

  const read = (): Input => {
    const k = keys.current;
    let x = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0);
    let y = (k.has('arrowdown') || k.has('s') ? 1 : 0) - (k.has('arrowup') || k.has('w') ? 1 : 0);
    if (!x && !y) {
      x = stick.current.x;
      y = stick.current.y;
    }
    const p = pending.current;
    const out: Input = {
      move: { x, y },
      pass: p.pass,
      steal: p.steal,
      shoot: p.shoot !== null,
      shotPower: p.shoot ?? undefined,
      sprint: k.has('shift'),
    };
    pending.current = { pass: false, steal: false, shoot: null };
    return out;
  };

  const charge = () => (chargeStart.current === null ? null : chargeValue((performance.now() - chargeStart.current) / 1000));
  return { read, charge, stick, pending, startCharge, releaseCharge };
}

export type MatchInput = ReturnType<typeof useMatchInput>;

/** Dokunmatik kontroller: solda yüzen joystick, sağda Şut (basılı tut), Pas, Çal. */
export function TouchControls({ input, onBall }: { input: MatchInput; onBall: boolean }) {
  const base = useRef<{ x: number; y: number; id: number } | null>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const R = 46;
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const b = base.current;
    if (!b || b.id !== e.pointerId) return;
    const dx = e.clientX - b.x;
    const dy = e.clientY - b.y;
    const d = Math.hypot(dx, dy);
    const k = d > R ? R / d : 1;
    input.stick.current = { x: (dx * k) / R, y: (dy * k) / R };
    if (knob.current) knob.current.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  };
  const end = (e: RPointerEvent<HTMLDivElement>) => {
    if (base.current?.id !== e.pointerId) return;
    base.current = null;
    input.stick.current = { x: 0, y: 0 };
    if (knob.current) knob.current.style.transform = '';
  };
  return (
    <div className="match-touch">
      <div
        className="match-stick"
        onPointerDown={(e) => {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* bazı tarayıcılarda sentetik olaylar yakalanamaz; joystick yine çalışır */
          }
          const r = e.currentTarget.getBoundingClientRect();
          base.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.pointerId };
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        aria-label={t('match.controls.stick')}
        role="application"
      >
        <span ref={knob} className="match-knob" />
      </div>
      <div className="match-btns">
        <button
          className="match-btn shoot"
          disabled={!onBall}
          onPointerDown={(e) => {
            e.preventDefault();
            input.startCharge();
          }}
          onPointerUp={() => input.releaseCharge()}
          onPointerLeave={() => input.releaseCharge()}
        >
          {t('match.controls.shoot')}
        </button>
        <button className="match-btn pass" disabled={!onBall} onPointerDown={(e) => { e.preventDefault(); input.pending.current.pass = true; }}>
          {t('match.controls.pass')}
        </button>
        <button className="match-btn steal" disabled={onBall} onPointerDown={(e) => { e.preventDefault(); input.pending.current.steal = true; }}>
          {t('match.controls.steal')}
        </button>
      </div>
    </div>
  );
}
