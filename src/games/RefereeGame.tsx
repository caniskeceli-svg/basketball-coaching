import { useMemo, useState } from 'react';
import { makeRng } from '../lib/geom';
import { tDyn, t } from '../i18n';
import { makeRefQuiz, type Call } from './logic';
import type { GameProps } from './types';

/** Hakem Ol: durumu oku, doğru hakem kararını seç. */
export function RefereeGame({ onFinish }: GameProps) {
  const questions = useMemo(() => makeRefQuiz(makeRng(Date.now() % 1e9)), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<Call | null>(null);
  const q = questions[i]!;

  const choose = (c: Call) => {
    if (picked) return;
    setPicked(c);
    if (c === q.answer) setScore(score + 1);
  };
  const next = () => {
    if (i + 1 >= questions.length) return onFinish(score);
    setI(i + 1);
    setPicked(null);
  };

  return (
    <div className="game">
      <div className="game-hud">
        <span>{t('games.shotN', { n: i + 1, total: questions.length })}</span>
        <b>{t('games.points', { n: score })}</b>
      </div>
      <div className="ref-card">
        <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
          <circle cx="9" cy="14" r="6" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
          <rect x="11" y="8" width="11" height="5" rx="2" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
          <circle cx="9" cy="14" r="2" fill="#854d0e" />
        </svg>
        <p>{tDyn(`games.hakem.q.${q.id}.text`)}</p>
      </div>
      <div className="choice-list">
        {q.options.map((c) => (
          <button
            key={c}
            className={`btn btn-big choice${picked ? (c === q.answer ? ' right' : c === picked ? ' wrong' : '') : ''}`}
            onClick={() => choose(c)}
            disabled={!!picked}
          >
            {tDyn(`games.hakem.call.${c}`)}
          </button>
        ))}
      </div>
      {picked && (
        <div className={`feedback ${picked === q.answer ? 'ok' : 'bad'}`} role="status">
          <b>{picked === q.answer ? t('quiz.correct') : t('games.hakem.wrong', { call: tDyn(`games.hakem.call.${q.answer}`) })}</b>
          <p>{tDyn(`games.hakem.q.${q.id}.why`)}</p>
          <button className="btn btn-primary btn-big" onClick={next}>{i + 1 < questions.length ? t('quiz.next') : t('quiz.finish')}</button>
        </div>
      )}
    </div>
  );
}
