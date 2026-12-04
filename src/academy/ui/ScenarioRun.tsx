import { useEffect, useRef, useState } from 'react';
import { useRafLoop } from '../../lib/useRaf';
import { useAppState } from '../../state/AppState';
import { TEAM_COLORS } from '../../state/theme';
import { lt, t } from '../../i18n';
import { STEP, holderOf } from '../../match/engine';
import { ActionButtons, Joystick, useMatchInput } from '../../match/controls';
import { PixelRenderer } from '../../match/render/PixelRenderer';
import { TacticalRenderer } from '../../match/render/TacticalRenderer';
import { ModernRenderer } from '../../match/render/ModernRenderer';
import type { ViewId } from '../../match/render/types';
import { scenarioRoles, startScenario, stepScenario, type Cond, type MatchScenario, type ScenarioResult } from '../../match/scenario';
import type { PlayerId } from '../../match/engine/types';

/**
 * Maç motoru senaryosu: dersten açılır, kısa sürer, sonunda derse döner.
 * "Baştan başla" senaryoyu ilk haline kurar. Durum ref'te tutulur (görünüm değişince sıfırlanmaz).
 */
const usesScreen = (c: Cond): boolean => c.k === 'screenThen' || c.k === 'screenPass' || (c.k === 'all' && c.of.some(usesScreen));

export function ScenarioRun({ sc, embedded, onAttempt, onDone }: {
  sc: MatchScenario; embedded?: boolean; onAttempt?: (result: NonNullable<ScenarioResult>, role: PlayerId, hint: boolean, retry: boolean) => void; onDone?: () => void;
}) {
  const { profile, setProgressMax } = useAppState();
  const homeColor = TEAM_COLORS[profile?.teamColor ?? 'red'].main;
  const [attempt, setAttempt] = useState(0);
  const roles = scenarioRoles(sc);
  const [role, setRole] = useState<PlayerId>(roles[0]!);
  const [initialRun] = useState(() => startScenario(sc, 1, roles[0]));
  const run = useRef(initialRun);
  const [result, setResult] = useState<ScenarioResult>(null);
  const [intro, setIntro] = useState(true);
  const [hintUsed, setHintUsed] = useState(false);
  const [view, setView] = useState<ViewId>('B');
  const [, setTick] = useState(0);
  const acc = useRef(0);
  const needsScreen = sc.success.concat(sc.alt ?? []).some(usesScreen);
  const input = useMatchInput(!intro && !result, needsScreen ? 'advanced' : 'easy');

  useEffect(() => {
    document.body.classList.add('in-match');
    return () => document.body.classList.remove('in-match');
  }, []);

  useRafLoop(!intro && !result, (dt) => {
    acc.current += dt;
    let r: ScenarioResult = null;
    while (acc.current >= STEP && !r) {
      acc.current -= STEP;
      r = stepScenario(sc, run.current.s, run.current.mem, input.read());
    }
    if (r) {
      setResult(r);
      if (r.kind !== 'fail') setProgressMax('ak:scenario:' + sc.id, Date.now());
      onAttempt?.(r, run.current.mem.user, hintUsed, attempt > 0);
    }
    setTick((n) => n + 1);
  });

  const restart = () => {
    run.current = startScenario(sc, attempt + 2, role);
    acc.current = 0;
    setAttempt(attempt + 1);
    setResult(null);
    setIntro(true);
    setHintUsed(false);
  };
  const s = run.current.s;
  const left = Math.max(0, Math.ceil(sc.seconds - (s.time - run.current.mem.t0)));
  const me = s.players.find((p) => p.id === run.current.mem.user)!;
  const onBall = holderOf(s)?.id === me.id && (s.phase === 'live' || s.phase === 'inbound');
  const Renderer = view === 'A' ? TacticalRenderer : view === 'B' ? PixelRenderer : ModernRenderer;
  // Başarısızlıkta koç yalnızca GERÇEKLEŞEN olayı söyler (pas arası, top çalındı, süre doldu…), sonra öneriyi verir.
  const failText = result?.kind === 'fail' ? t(`academy.fail.${result.detail ?? 'timeout'}` as 'academy.fail.timeout') : '';
  const coachLine = result?.kind === 'fail' ? failText
    : result?.kind === 'success' ? lt(sc.coach.success)
    : result?.kind === 'alt' ? t('academy.scAltNote')
    : lt(hintUsed ? sc.coach.hint : sc.coach.start);
  const pickRole = (r: PlayerId) => {
    setRole(r);
    run.current = startScenario(sc, attempt + 1, r);
    acc.current = 0;
  };

  return (
    <div className={`scenario-run match control-${needsScreen ? 'advanced' : 'easy'}${embedded ? ' embedded' : ''}`}>
      <div className="match-hud">
        <span className="match-score home" style={{ background: homeColor }}>{lt(sc.title)}</span>
        {sc.score && <span className="match-score">{s.score.home}–{s.score.away}</span>}
        <span className="match-clock">{left}<small>{t('academy.seconds')}</small></span>
      </div>
      <p className="match-status scenario-goal" aria-live="polite"><b>{t('academy.goal')}</b> {lt(sc.goal)}</p>
      <div className="match-layout">
        <div className="match-side left">{!result && <Joystick input={input} />}</div>
        <div className={`match-stage view-${view}`}>
          <Renderer state={s} tick={attempt} homeColor={homeColor} />
          <div className={`coach-tip ${result?.kind === 'fail' ? 'tip' : 'praise'}`} role="status">
            <b>{t('match.coach.name')}</b> {coachLine}
          </div>
          {intro && (
            <div className="match-overlay teach">
              <div className="teach-card">
                <b>{lt(sc.title)}</b>
                <p>{lt(sc.coach.start)}</p>
                {roles.length > 1 && (
                  <div className="role-pick" role="group" aria-label={t('academy.pickRole')}>
                    <span>{t('academy.pickRole')}</span>
                    {roles.map((r) => (
                      <button key={r} className={`btn btn-small${role === r ? ' btn-primary' : ''}`} aria-pressed={role === r} onClick={() => pickRole(r)}>
                        {t('academy.roleN', { n: s.players.find((p) => p.id === r)?.number ?? r })}
                      </button>
                    ))}
                  </div>
                )}
                <button className="btn btn-primary btn-big" onClick={() => setIntro(false)}>{t('academy.startScenario')}</button>
              </div>
            </div>
          )}
          {result && (
            <div className="match-overlay teach" role="dialog" aria-label={t('academy.scenarioResult')}>
              <div className="teach-card">
                <b>{result.kind === 'success' ? t('academy.scSuccess') : result.kind === 'alt' ? t('academy.scAlt') : t('academy.scFail')}</b>
                <p>{coachLine}</p>
                {result.kind === 'fail' && <p className="hint"><b>{t('academy.coachAdvice')}</b> {lt(sc.coach.hint)}</p>}
                <div className="btn-row">
                  <button className="btn btn-big" onClick={restart}>{t('academy.restart')}</button>
                  {onDone && <button className="btn btn-primary btn-big" onClick={onDone}>{result.kind === 'fail' ? t('academy.backToLesson') : t('learn.continue')}</button>}
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="match-side right">{!result && <ActionButtons input={input} onBall={onBall} offense={s.possession === 'home'} mode={needsScreen ? 'advanced' : 'easy'} freeThrow={false} />}</div>
      </div>
      <div className="match-toolbar">
        {(['A', 'B', 'C'] as ViewId[]).map((v) => (
          <button key={v} className={`btn btn-small${view === v ? ' btn-primary' : ''}`} aria-pressed={view === v} onClick={() => setView(v)}>{t(`match.view.${v}` as 'match.view.A')}</button>
        ))}
        {!intro && !result && <button className="btn btn-small" aria-pressed={hintUsed} onClick={() => setHintUsed(true)}>{t('academy.hint')}</button>}
        {!result && <button className="btn btn-small" onClick={restart}>{t('academy.restart')}</button>}
        {onDone && !result && <button className="btn btn-small" onClick={onDone}>{t('academy.skip')}</button>}
      </div>
    </div>
  );
}
