import { useEffect, useRef } from 'react';
import { gameActivity } from '../gamecenter/activity';
import { activeClock, measuredScreen } from './activityClock';
import { recordActiveSecond } from './outbox';
import { canCollectUsage, collectScreen, flushAnonymousUsage } from './usage';
import { managedPlayer } from './workspace';

export function ActivityMeter({ section }: { section?: string }) {
  const screen = measuredScreen(section);
  const visit = useRef<{ screen: string | undefined; opened: boolean }>({ screen: undefined,opened:false });
  useEffect(() => {
    if (visit.current.screen !== screen) visit.current = {screen,opened:false};
    if (!screen) return;
    const clock = activeClock(performance.now());
    let seconds = 0;
    const flush = () => {
      if (seconds > 0) collectScreen(screen,seconds);
      seconds = 0;
    };
    const interact = (event: Event) => { if (event.isTrusted && !document.hidden) clock.interact(performance.now()); };
    const step = () => {
      const visible = !document.hidden;
      const mayCollect = canCollectUsage();
      if (!mayCollect) { seconds = 0; visit.current.opened = false; }
      if (visible && mayCollect && !visit.current.opened) visit.current.opened = collectScreen(screen,0);
      const second = clock.tick(performance.now(),Date.now(),visible,gameActivity()==='paused');
      if (second === undefined) return;
      if (managedPlayer) recordActiveSecond(second);
      if (mayCollect && ++seconds === 15) flush();
    };
    const visibility = () => {
      clock.reset(performance.now());
      if (document.hidden) { flush(); flushAnonymousUsage(); }
    };
    window.addEventListener('pointerdown',interact);
    window.addEventListener('keydown',interact);
    document.addEventListener('visibilitychange',visibility);
    const timer = window.setInterval(step,1000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pointerdown',interact);
      window.removeEventListener('keydown',interact);
      document.removeEventListener('visibilitychange',visibility);
      flush();
    };
  },[screen]);
  return null;
}
