import { useMemo, useState } from 'react';
import { Celebration } from '../components/Celebration';
import { CourtPositionControls } from '../components/CourtPositionControls';
import { CourtView } from '../court/CourtView';
import { ANIM } from '../anim/timeline';
import { BUILTIN_PLAYS } from '../plays';
import { generateQuiz, isCorrect, QUESTIONS_PER_SESSION, type Question } from '../quiz/generate';
import { highlightFor, useAppState } from '../state/AppState';
import { dist, type Point } from '../lib/geom';
import { answerId } from '../stats/answers';
import { questionKey } from '../stats/keys';
import type { PlayerId, PlayerPositions } from '../plays/schema';
import { lt, t, tDyn } from '../i18n';
import { roleLong } from './Scenario';
import { href } from '../lib/router';

function ballPoint(q: Question, players: PlayerPositions): Point | null {
  if (q.ball === null) return null;
  if (typeof q.ball === 'string') {
    const p = players[q.ball];
    return p ? { x: p.x + ANIM.ballOffset.x, y: p.y + ANIM.ballOffset.y } : null;
  }
  return q.ball;
}

function prompt(q: Question): string {
  if (q.kind === 'defense') return t('quiz.defensePrompt', { ball: q.ballHolder.slice(1), n: q.position });
  if (q.kind === 'situation') return `${lt(q.title)}: ${lt(q.text)}`;
  return t('quiz.offensePrompt', { title: lt(q.playTitle), text: lt(q.stepText), n: q.position });
}

export function Quiz() {
  const { profile, settings, updateSettings, recordAnswer } = useAppState();
  // "Her pozisyon" modunda (sabit pozisyon yok) bütün pozisyonlardan sorulur.
  const fixed = profile?.position ?? null;
  const position = settings.quizScope === 'mine' ? fixed : null;
  const [seed, setSeed] = useState(() => Date.now() % 1e9);
  const questions = useMemo(() => generateQuiz({ seed, plays: BUILTIN_PLAYS, position }), [seed, position]);
  // Yeni ders/tur için yeni oturum kimliği: bağımlılık bilerek eklendi.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sessionId = useMemo(() => answerId(), [seed]);
  const [i, setI] = useState(0);
  const [pos, setPos] = useState<Point | null>(null);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);

  const restart = () => {
    setSeed((s) => s + 1);
    setI(0);
    setPos(null);
    setAnswered(null);
    setScore(0);
  };

  if (i >= questions.length) {
    return (
      <div className="page center">
        <Celebration kind={score >= 8 ? 'record' : 'swish'} label={t('quiz.plusScore', { n: score })} />
        <h1>{t('quiz.doneTitle')}</h1>
        <p className="big-score">{t('quiz.summary', { total: QUESTIONS_PER_SESSION, correct: score })}</p>
        <p>{score >= 8 ? t('quiz.doneGreat') : score >= 5 ? t('quiz.doneGood') : t('quiz.doneTry')}</p>
        <button className="btn btn-primary btn-big" onClick={restart}>{t('quiz.again')}</button>
        <a className="btn btn-big" href={href('gelisim')}>{t('progress.see')}</a>
      </div>
    );
  }

  const q = questions[i]!;
  const current = pos ?? q.start;
  const players: PlayerPositions = { ...q.players, [q.playerId]: current };
  // Her soruda çocuk o sorunun oyuncusudur.
  const team = q.kind === 'defense' ? 'defense' : q.team;
  const hl = highlightFor({ position: q.position }, team);
  const check = () => {
    const ok = isCorrect(q, current);
    setAnswered(ok);
    recordAnswer({
      s: 'quiz',
      k: team === 'defense' ? 'def' : 'off',
      p: q.position,
      q: questionKey(q),
      ok: ok ? 1 : 0,
      g: sessionId,
      m: Math.min(400, Math.round(dist(current, q.target) * 10)),
    });
    if (ok) setScore((s) => s + 1);
  };
  const next = () => {
    setI(i + 1);
    setPos(null);
    setAnswered(null);
  };
  const move = (id: PlayerId, p: Point) => {
    if (id === q.playerId && answered === null) setPos(p);
  };
  const explanation = q.kind === 'defense' ? roleLong(q.role) : lt(q.explanation);

  return (
    <div className="page page-player">
      <div className="quiz-head">
        <h1>{t('quiz.title')}</h1>
        <span className="badge">{t('quiz.progress', { n: i + 1, total: questions.length })}</span>
      </div>
      {i === 0 && answered === null && fixed !== null && (
        <div className="seg quiz-scope">
          {(['mine', 'all'] as const).map((s) => (
            <button key={s} className={settings.quizScope === s ? 'selected' : ''} aria-pressed={settings.quizScope === s} onClick={() => { updateSettings({ quizScope: s }); restart(); }}>
              {t(s === 'mine' ? 'quiz.scopeMine' : 'quiz.scopeAll')}
            </button>
          ))}
        </div>
      )}
      <div className="player">
        <div className="step-text">
          <span className="step-num">{t(team === 'defense' ? 'quiz.kindDefense' : 'quiz.kindOffense')} · {tDyn(`position.${q.position}`)}</span>
          <p>{prompt(q)}</p>
        </div>
        <div className="court-wrap">
          <CourtView
            court={q.court}
            players={players}
            ball={ballPoint(q, players)}
            highlightId={hl}
            labels={answered === null && !hl ? { [q.playerId]: t('quiz.dragMe') } : undefined}
            ghosts={answered !== null ? [{ key: 'target', id: q.playerId, pos: q.target }] : []}
            interactiveIds={answered === null ? [q.playerId] : []}
            onDragMove={move}
            onDragEnd={move}
            onCourtTap={answered === null ? setPos : undefined}
            ariaLabel={t('quiz.courtAria')}
          />
        </div>
        {answered === null ? (
          <>
          <p className="hint">{t('court.placeControls')}</p>
          <CourtPositionControls court={q.court} current={current} onMove={setPos} />
          <button className="btn btn-primary btn-big" onClick={check} disabled={!pos}>
            {t('quiz.check')}
          </button>
          </>
        ) : (
          <div className={`feedback ${answered ? 'ok' : 'bad'}`} role="status">
            <b>{answered ? t('quiz.correct') : t('quiz.wrong')}</b>
            <p>{explanation}</p>
            {!answered && <p className="hint">{t('quiz.ghostHint')}</p>}
            <button className="btn btn-primary btn-big" autoFocus onClick={next}>
              {i + 1 < questions.length ? t('quiz.next') : t('quiz.finish')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
