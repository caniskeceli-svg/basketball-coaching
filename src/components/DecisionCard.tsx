import { useMemo, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { finalFrame } from '../anim/timeline';
import { findBuiltin } from '../plays';
import type { Decision } from '../learn/schema';
import { lt, t } from '../i18n';

/** "Sen olsan ne yapardın?": durumun görüntüsü + 3 seçenek. Yanlışta tekrar düşünülür, doğruda neden gösterilir. */
export function DecisionCard({ d, onDone, nextLabel, onAnswer }: { d: Decision; onDone: () => void; nextLabel: string; onAnswer?: (firstTry: boolean) => void }) {
  const play = findBuiltin(d.play)!;
  const frame = useMemo(() => finalFrame(play.steps[d.step]!), [play, d.step]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const correctIdx = d.options.findIndex((o) => o.correct);
  return (
    <div className="player decision">
      <div className="court-wrap decision-court">
        <CourtView court={play.court} players={frame.players} ball={frame.ball} highlightId={d.you} ariaLabel={t('learn.decisionAria')} />
      </div>
      <div className="step-text">
        <span className="step-num">{t('learn.whatWouldYouDo')}</span>
        <p><b>{lt(d.question)}</b></p>
      </div>
      <div className="choice-list">
        {d.options.map((o, i) => (
          <button
            key={i}
            className={`btn btn-big choice${right && i === correctIdx ? ' right' : wrong.includes(i) ? ' wrong' : ''}`}
            disabled={right || wrong.includes(i)}
            onClick={() => {
              if (wrong.length === 0) onAnswer?.(i === correctIdx);
              if (i === correctIdx) setRight(true);
              else setWrong([...wrong, i]);
            }}
          >
            {lt(o.text)}
          </button>
        ))}
      </div>
      {!right && wrong.length > 0 && <p className="game-msg bad">{t('learn.thinkAgain')}</p>}
      {right && (
        <div className="feedback ok" role="status">
          <b>{wrong.length === 0 ? t('quiz.correct') : t('learn.gotIt')}</b>
          <p>{lt(d.why)}</p>
          <button className="btn btn-primary btn-big" onClick={onDone}>{nextLabel}</button>
        </div>
      )}
    </div>
  );
}
