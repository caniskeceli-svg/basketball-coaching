import { useRef, useState } from 'react';
import { tDyn, t } from '../i18n';
import { DragShootCourt } from './DragShootCourt';
import { LEVELS } from './hoopPhysics';
import type { GameProps } from './types';

const BALLS = 3;
/** İlk iki seviyede atış yolunun tamamı, sonrakilerde sadece başı gösterilir. */
const previewFor = (i: number) => (i < 2 ? 0.9 : i < 4 ? 0.3 : 0.15);

/** Şut Merdiveni: her seviyede pota uzaklaşır ya da önüne engel gelir. 3 top hakkın var. */
/** fullPreview: "Keskin Göz" gücü, atış yolu hep tam görünür. goal: kaç seviye geçilince biter. */
export function LadderGame({ onFinish, fullPreview, goal }: GameProps & { fullPreview?: boolean; goal?: number }) {
  const target = Math.min(goal ?? LEVELS.length, LEVELS.length);
  const [lv, setLv] = useState(0);
  const [balls, setBalls] = useState(BALLS);
  const done = useRef(false);
  const level = LEVELS[lv]!;

  const onShotEnd = (made: boolean) => {
    if (done.current) return;
    if (made) {
      if (lv + 1 >= target) {
        done.current = true;
        return onFinish(lv + 1);
      }
      setLv(lv + 1);
    } else {
      const b = balls - 1;
      setBalls(b);
      if (b <= 0) {
        done.current = true;
        onFinish(lv);
      }
    }
  };

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.ladder.level', { n: lv + 1, total: LEVELS.length })}</span>
        <b aria-label={t('games.lives', { n: balls })}>{'●'.repeat(balls)}{'○'.repeat(BALLS - balls)}</b>
      </div>
      <p className="game-msg">{tDyn(`games.ladder.names.${level.name}`)}</p>
      <DragShootCourt key={lv} level={level} preview={fullPreview ? 0.9 : previewFor(lv)} onShotEnd={onShotEnd} />
    </div>
  );
}
