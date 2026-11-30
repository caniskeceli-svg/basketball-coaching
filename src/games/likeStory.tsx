import { useRef, useState, type ReactElement } from 'react';
import { t } from '../i18n';
import { DragShootCourt } from './DragShootCourt';
import { DunkGame } from './DunkGame';
import { LadderGame } from './LadderGame';
import { SlalomGame } from './SlalomGame';
import { ThreePointGame } from './ThreePointGame';
import { THREE_POINT_LEVEL } from './hoopPhysics';
import type { GameProps } from './types';

/**
 * "Like {ad}" hikâye modu: sihirli ayakkabılar. Her bölüm bir gücü açar ve o güçle
 * mevcut mini oyunlardan biri oynanır. İlerleme: oyun kaydında 'like' oyununun en iyi
 * skoru = tamamlanan bölüm sayısı (cihazlar arasında en yüksek değer korunur).
 */
export type Chapter = {
  key: 'keskinGoz' | 'simsekHiz' | 'ucanSmac' | 'uclukYagmuru' | 'buyukMac';
  goal: number;
  render: (p: GameProps) => ReactElement;
};

const FINAL_TRIES = 3;

/** Büyük Maç: skor berabere, son saniye. Üç sayı çizgisinden 3 hakta bir sayı yeter. */
function BuzzerBeater({ onFinish }: GameProps) {
  const [left, setLeft] = useState(FINAL_TRIES);
  const done = useRef(false);
  return (
    <div className="game">
      <div className="game-hud">
        <span className="buzzer">{t('like.buzzer', { n: left })}</span>
        <b>{t('like.tied')}</b>
      </div>
      <DragShootCourt
        key={left}
        level={THREE_POINT_LEVEL}
        preview={0.9}
        ballColor="#facc15"
        onShotEnd={(made) => {
          if (done.current) return;
          if (made) {
            done.current = true;
            return onFinish(1);
          }
          if (left - 1 <= 0) {
            done.current = true;
            return onFinish(0);
          }
          setLeft(left - 1);
        }}
      />
    </div>
  );
}

export const CHAPTERS: Chapter[] = [
  { key: 'keskinGoz', goal: 3, render: (p) => <LadderGame {...p} fullPreview goal={3} /> },
  { key: 'simsekHiz', goal: 3, render: (p) => <SlalomGame {...p} speed={10} /> },
  { key: 'ucanSmac', goal: 10, render: (p) => <DunkGame {...p} boost /> },
  { key: 'uclukYagmuru', goal: 8, render: (p) => <ThreePointGame {...p} preview={0.9} /> },
  { key: 'buyukMac', goal: 1, render: (p) => <BuzzerBeater {...p} /> },
];

export const chapterPassed = (i: number, score: number) => score >= CHAPTERS[i]!.goal;
