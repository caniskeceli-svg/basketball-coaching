import { useEffect, useRef, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import type { Input } from './engine';
import { t } from '../i18n';

/** Şut çubuğu: basılı tutma süresi (sn) → güç (0–1). 1 saniyede dolar, sonra dolu kalır. */
export const CHARGE_SECONDS = 1.0;
export const chargeValue = (heldSec: number) => Math.min(1, heldSec / CHARGE_SECONDS);

export type ControlMode = 'easy' | 'advanced';
type Pending = { pass: boolean; steal: boolean; shoot: number | null; tapShoot: boolean; switchPlayer: boolean; callScreen: boolean; move2: boolean };
const EMPTY: Pending = { pass: false, steal: false, shoot: null, tapShoot: false, switchPlayer: false, callScreen: false, move2: false };

/**
 * Maç girdisi: klavye ve dokunmatik aynı yapıya yazar. read() o karenin girdisini verir;
 * tek seferlik düğmeler okununca temizlenir.
 * Klavye: oklar/WASD hareket · Boşluk/K şut (Kolay: dokun; Gelişmiş: basılı tut-bırak) · J/E pas
 * · L/Q top çal · Shift hızlı koşu · Z oyuncu değiştir · X perde çağır · C crossover.
 */
export function useMatchInput(enabled: boolean, mode: ControlMode) {
  const keys = useRef(new Set<string>());
  const stick = useRef({ x: 0, y: 0 });
  const sprintTouch = useRef(false);
  const pending = useRef<Pending>({ ...EMPTY });
  const chargeStart = useRef<number | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const startCharge = () => {
    if (modeRef.current === 'easy') {
      pending.current.tapShoot = true;
      return;
    }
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
      held.add(k);
      if (k === ' ' || k === 'k') startCharge();
      if (k === 'j' || k === 'e') pending.current.pass = true;
      if (k === 'l' || k === 'q') pending.current.steal = true;
      if (k === 'z') pending.current.switchPlayer = true;
      if (k === 'x') pending.current.callScreen = true;
      if (k === 'c') pending.current.move2 = true;
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      held.delete(k);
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
    const adv = modeRef.current === 'advanced';
    const out: Input = {
      move: { x, y },
      pass: p.pass,
      steal: p.steal,
      shoot: p.shoot !== null || p.tapShoot,
      // Kolay modda dokunuş ideal güçte sayılır (çubuk yok).
      shotPower: p.shoot ?? undefined,
      sprint: adv && (k.has('shift') || sprintTouch.current),
      switchPlayer: adv && p.switchPlayer,
      callScreen: adv && p.callScreen,
      move2: adv && p.move2,
    };
    pending.current = { ...EMPTY };
    return out;
  };

  const charge = () => (chargeStart.current === null ? null : chargeValue((performance.now() - chargeStart.current) / 1000));
  return { read, charge, stick, pending, sprintTouch, startCharge, releaseCharge };
}

export type MatchInput = ReturnType<typeof useMatchInput>;

/** Joystick: dokunduğun yerde ortalanır; her parmak ayrı izlenir (çoklu dokunma). */
export function Joystick({ input }: { input: MatchInput }) {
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
  );
}

function Btn({ cls, label, disabled, onDown, onUp, children }: { cls: string; label: string; disabled?: boolean; onDown: () => void; onUp?: () => void; children?: ReactNode }) {
  return (
    <button
      className={`match-btn ${cls}`}
      disabled={disabled}
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onDown();
      }}
      onPointerUp={() => onUp?.()}
      onPointerLeave={() => onUp?.()}
      onPointerCancel={() => onUp?.()}
    >
      {children ?? label}
    </button>
  );
}

/**
 * Dokunmatik düğmeler. Kolay: Şut / Pas (top sendeyken) ya da Savun (top çalma; savunmada) — büyük.
 * Gelişmiş: Şut (basılı tut), Pas (joystick yönüne), Çal, Hızlı koş, Değiştir, Perde, Crossover.
 */
export function ActionButtons({ input, onBall, offense, mode, freeThrow }: { input: MatchInput; onBall: boolean; offense: boolean; mode: ControlMode; freeThrow: boolean }) {
  const set = (k: keyof Pending) => () => {
    (input.pending.current as Record<string, unknown>)[k] = true;
  };
  if (mode === 'easy') {
    return (
      <div className="match-btns easy">
        {onBall || freeThrow ? (
          <>
            <Btn cls="shoot big" label={t('match.controls.shoot')} onDown={input.startCharge} onUp={input.releaseCharge} />
            {!freeThrow && <Btn cls="pass big" label={t('match.controls.pass')} onDown={set('pass')} />}
          </>
        ) : offense ? (
          <p className="match-btn-hint">{t('match.controls.offBallHint')}</p>
        ) : (
          <Btn cls="steal big" label={t('match.controls.defend')} onDown={set('steal')} />
        )}
      </div>
    );
  }
  return (
    <div className="match-btns advanced">
      <Btn cls="shoot" label={t('match.controls.shoot')} disabled={!onBall && !freeThrow} onDown={input.startCharge} onUp={input.releaseCharge} />
      <Btn cls="pass" label={t('match.controls.pass')} disabled={!onBall} onDown={set('pass')} />
      <Btn cls="steal" label={t('match.controls.steal')} disabled={onBall || offense} onDown={set('steal')} />
      <Btn cls="sprint" label={t('match.controls.sprint')} onDown={() => (input.sprintTouch.current = true)} onUp={() => (input.sprintTouch.current = false)} />
      <Btn cls="screen" label={t('match.controls.screen')} disabled={!onBall} onDown={set('callScreen')} />
      <Btn cls="cross" label={t('match.controls.cross')} disabled={!onBall} onDown={set('move2')} />
      <Btn cls="switch" label={t('match.controls.switch')} disabled={offense} onDown={set('switchPlayer')} />
    </div>
  );
}
