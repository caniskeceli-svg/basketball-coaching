import { useEffect, useRef } from 'react';

/**
 * Game Center duraklatması: oyun kabuğu duraklatınca bütün oyun döngüleri dt biriktirmeden bekler
 * (eski mini oyunlar da bu döngüyü kullandığı için ortak duraklatmaya uyar).
 */
let loopsPaused = false;
export const setLoopsPaused = (paused: boolean) => { loopsPaused = paused; };
export const areLoopsPaused = () => loopsPaused;

/** active iken her karede cb(dt saniye) çağırır. */
export function useRafLoop(active: boolean, cb: (dt: number) => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return;
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!loopsPaused) ref.current(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
}
