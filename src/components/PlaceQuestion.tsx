import { useState } from 'react';
import { CourtView } from '../court/CourtView';
import { ANIM } from '../anim/timeline';
import { isCorrect, type Question } from '../quiz/generate';
import { highlightFor } from '../state/AppState';
import { dist, type Point } from '../lib/geom';
import type { PlayerId, PlayerPositions } from '../plays/schema';
import { lt, t } from '../i18n';
import { CourtPositionControls } from './CourtPositionControls';

/** "Doğru yere sürükle" tek soru: öğrenme yolunun "Kendin dene" adımı. */
export function PlaceQuestion({ q, onNext, nextLabel, onAnswer }: { q: Question; onNext: (correct: boolean) => void; nextLabel: string; onAnswer?: (ok: boolean, distM: number) => void }) {
  const [pos, setPos] = useState<Point | null>(null);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const current = pos ?? q.start;
  const players: PlayerPositions = { ...q.players, [q.playerId]: current };
  const holder = typeof q.ball === 'string' ? players[q.ball] : null;
  const ball = q.ball === null ? null : typeof q.ball === 'string' ? (holder ? { x: holder.x + ANIM.ballOffset.x, y: holder.y + ANIM.ballOffset.y } : null) : q.ball;
  const team = q.kind === 'defense' ? 'defense' : q.team;
  const move = (id: PlayerId, p: Point) => id === q.playerId && answer === null && setPos(p);
  const text = q.kind === 'offense' ? lt(q.stepText) : '';
  return (
    <div className="player">
      <div className="step-text">
        <p>{text}</p>
        <p><b>{t('learn.placePrompt', { n: q.position })}</b></p>
      </div>
      <div className="court-wrap">
        <CourtView
          court={q.court}
          players={players}
          ball={ball}
          highlightId={highlightFor({ position: q.position }, team)}
          ghosts={answer !== null ? [{ key: 'target', id: q.playerId, pos: q.target }] : []}
          interactiveIds={answer === null ? [q.playerId] : []}
          onDragMove={move}
          onDragEnd={move}
          onCourtTap={answer === null ? setPos : undefined}
          ariaLabel={t('quiz.courtAria')}
        />
      </div>
      {answer === null ? (
        <>
        <p className="hint">{t('court.placeControls')}</p>
        <CourtPositionControls court={q.court} current={current} onMove={setPos} />
        <button
          className="btn btn-primary btn-big"
          onClick={() => {
            const ok = isCorrect(q, current);
            setAnswer(ok);
            onAnswer?.(ok, dist(current, q.target));
          }}
          disabled={!pos}
        >
          {t('quiz.check')}
        </button>
        </>
      ) : (
        <div className={`feedback ${answer ? 'ok' : 'bad'}`} role="status">
          <b>{answer ? t('quiz.correct') : t('quiz.wrong')}</b>
          {q.kind === 'offense' && <p>{lt(q.explanation)}</p>}
          {!answer && <p className="hint">{t('quiz.ghostHint')}</p>}
          <button className="btn btn-primary btn-big" autoFocus onClick={() => onNext(answer)}>{nextLabel}</button>
        </div>
      )}
    </div>
  );
}
