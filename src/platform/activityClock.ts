const IDLE_MS = 30_000;

export const measuredScreens = [
  'home','ogren','iq','quiz','oyunlar','izle','mac','senaryo','pozisyonlar','ciz','sozluk',
  'filmler','ozetler','gelisim','yetenek','yildizim','like','funderstruck',
] as const;
export type MeasuredScreen = (typeof measuredScreens)[number];

export function measuredScreen(section?: string): MeasuredScreen | undefined {
  const screen = section ?? 'home';
  return measuredScreens.find(item => item === screen);
}

export function activeClock(start: number) {
  let previousTick = start;
  let lastAction = Number.NEGATIVE_INFINITY;
  let lastSecond = -1;
  return {
    interact(now: number) { lastAction = now; },
    reset(now: number) {
      previousTick = now;
      lastAction = Number.NEGATIVE_INFINITY;
    },
    tick(now: number, wall: number, visible: boolean, paused: boolean): number | undefined {
      const elapsed = now - previousTick;
      previousTick = now;
      if (!visible || paused || elapsed < 0 || elapsed >= 1600 || now - lastAction >= IDLE_MS) return;
      const second = Math.floor(wall / 1000);
      if (second === lastSecond) return;
      lastSecond = second;
      return second;
    },
  };
}
