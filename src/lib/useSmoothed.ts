import { useRef, useState } from 'react';
import { useRafLoop } from './useRaf';
import type { Point } from './geom';

/** Hedef noktalara yumuşakça yaklaşan konumlar (savunmanın "kayması" için). */
export function useSmoothed<K extends string>(targets: Partial<Record<K, Point>>, speed = 9): Partial<Record<K, Point>> {
  const [shown, setShown] = useState(targets);
  const ref = useRef(shown);
  const keys = Object.keys(targets) as K[];
  const moving = keys.some((k) => {
    const a = ref.current[k];
    const b = targets[k];
    return !a || !b || Math.hypot(a.x - b.x, a.y - b.y) > 0.01;
  });
  useRafLoop(moving, (dt) => {
    const k = 1 - Math.exp(-speed * dt);
    const next: Partial<Record<K, Point>> = {};
    for (const key of keys) {
      const b = targets[key]!;
      const a = ref.current[key] ?? b;
      const nx = a.x + (b.x - a.x) * k;
      const ny = a.y + (b.y - a.y) * k;
      next[key] = Math.hypot(nx - b.x, ny - b.y) < 0.01 ? b : { x: nx, y: ny };
    }
    ref.current = next;
    setShown(next);
  });
  return moving ? shown : targets;
}
