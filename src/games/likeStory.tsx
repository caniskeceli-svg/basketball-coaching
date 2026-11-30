import { useRef, useState, type ReactElement } from 'react';
import { t } from '../i18n';
import { DragShootCourt } from './DragShootCourt';
import { DunkGame } from './DunkGame';
import { LadderGame } from './LadderGame';
import { SlalomGame } from './SlalomGame';
import { ThreePointGame } from './ThreePointGame';
import { ThunderGame } from './ThunderGame';
import { THREE_POINT_LEVEL } from './hoopPhysics';
import type { GameProps } from './types';

/**
 * "Like {ad}" hikâye modu: sihirli ayakkabılar. Her bölüm bir gücü açar ve o güçle
 * mevcut mini oyunlardan biri oynanır. İlerleme: oyun kaydında 'like' oyununun en iyi
 * skoru = tamamlanan bölüm sayısı (cihazlar arasında en yüksek değer korunur).
 */
export type Chapter = {
  key: string;
  goal: number;
  render: (p: GameProps) => ReactElement;
};

/** Hikâye modu tanımı: bölümler, ilerlemenin kaydedildiği oyun kimliği, rota ve metin öneki. */
export type Story = { id: 'like' | 'funder'; gameId: 'like' | 'funder-hikaye'; route: string; i18n: 'like' | 'funder'; chapters: Chapter[] };

const FINAL_TRIES = 3;

/** Büyük Maç: skor berabere, son saniye. Üç sayı çizgisinden 3 hakta bir sayı yeter (basılı tut, yeşilde bırak). */
function BuzzerBeater({ onFinish, sky, prefix = 'like' }: GameProps & { sky?: 'day' | 'storm' | 'space'; prefix?: 'like' | 'funder' }) {
  const [left, setLeft] = useState(FINAL_TRIES);
  const done = useRef(false);
  return (
    <div className="game">
      <div className="game-hud">
        <span className="buzzer">{t(prefix === 'funder' ? 'funder.buzzer' : 'like.buzzer', { n: left })}</span>
        <b>{t('like.tied')}</b>
      </div>
      <DragShootCourt
        key={left}
        level={THREE_POINT_LEVEL}
        control="meter"
        preview={0}
        sky={sky}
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
  { key: 'ucanSmac', goal: 100, render: (p) => <DunkGame {...p} boost /> },
  { key: 'uclukYagmuru', goal: 8, render: (p) => <ThreePointGame {...p} /> },
  { key: 'buyukMac', goal: 1, render: (p) => <BuzzerBeater {...p} /> },
];

export const LIKE_STORY: Story = { id: 'like', gameId: 'like', route: 'like', i18n: 'like', chapters: CHAPTERS };

/** Funderstruck: Nevin Burant'ın yıldırım çarpan topu ve uzaydan gelen Zıpzıplar'a karşı maç. */
export const FUNDER_CHAPTERS: Chapter[] = [
  { key: 'yildirim', goal: 12, render: (p) => <ThunderGame {...p} /> },
  { key: 'uzayGemisi', goal: 100, render: (p) => <DunkGame {...p} boost theme="space" /> },
  { key: 'sifirYercekimi', goal: 10, render: (p) => <ThreePointGame {...p} sky="space" /> },
  { key: 'uzayliSlalom', goal: 3, render: (p) => <SlalomGame {...p} speed={9} /> },
  { key: 'galaksiFinali', goal: 1, render: (p) => <BuzzerBeater {...p} sky="space" prefix="funder" /> },
];
export const FUNDER_STORY: Story = { id: 'funder', gameId: 'funder-hikaye', route: 'funderstruck', i18n: 'funder', chapters: FUNDER_CHAPTERS };

export const storyPassed = (story: Story, i: number, score: number) => score >= story.chapters[i]!.goal;
export const chapterPassed = (i: number, score: number) => storyPassed(LIKE_STORY, i, score);
