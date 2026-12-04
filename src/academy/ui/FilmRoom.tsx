import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { PlayPlayer } from '../../components/PlayPlayer';
import { lt, t, tDyn } from '../../i18n';
import { href } from '../../lib/router';
import { dist } from '../../lib/geom';
import { recordPlatformEvent } from '../../platform/outbox';
import { useAppState } from '../../state/AppState';
import { findAcademy } from '../academies';
import { simulate } from '../branch';
import { tx as T } from '../content/kit';
import { FILM_CLIPS, loadFilm, type FilmClip } from '../film';
import { sceneFrame } from '../scene';
import { ACADEMY_IDS, type AcademyId } from '../types';
import { BranchView, SceneCourt } from './blocks';
import { LEARNING_LINKS } from './LearningLinks';

export function FilmRoom({ id }: { id?: string }) {
  const { profile } = useAppState();
  const [level, setLevel] = useState<AcademyId | 'all'>('all');
  const clip = FILM_CLIPS.find((item) => item.id === id);
  if (clip) return <FilmRun key={clip.id + ':' + (profile?.id ?? '')} clip={clip} />;
  return <section className="page academy-feature-head film-room">
    <a href={href('ogren')} className="training-back">{t('academy.title')}</a>
    <h1>{lt(LEARNING_LINKS[2]!.title)}</h1>
    <p className="lead">{lt(LEARNING_LINKS[2]!.detail)}</p>
    <label className="field film-level">{t('academy.academies')}
      <select value={level} onChange={(e) => setLevel(e.target.value as AcademyId | 'all')}>
        <option value="all">{lt(T('Bütün seviyeler', 'All levels'))}</option>
        {ACADEMY_IDS.map((key) => <option key={key} value={key}>{lt(findAcademy(key)?.title)}</option>)}
      </select>
    </label>
    <ul className="film-clips">
      {FILM_CLIPS.filter((item) => level === 'all' || item.academy === level).map((item) => {
        const academy = findAcademy(item.academy)!;
        return <li key={item.id}>
          <a href={href('ogren', 'film', item.id)} className="learning-link" style={{ ['--ac' as string]: academy.color }}>
            <Icon name="watch" />
            <span><strong>{lt(item.title)}</strong><small>{lt(academy.title)}</small></span>
            <Icon name="right" size={20} />
          </a>
        </li>;
      })}
    </ul>
  </section>;
}

function FilmRun({ clip }: { clip: FilmClip }) {
  const { profile, setProgressMax } = useAppState();
  const [{ play, frames }] = useState(() => loadFilm(clip));
  const [watching, setWatching] = useState(true);
  const [moment, setMoment] = useState<number>();
  const [target, setTarget] = useState<string | number>();
  const [view, setView] = useState(0);
  const [result, setResult] = useState<number>();
  const [compared, setCompared] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const countedWatch = useRef(false);
  const scene = frames[clip.decision]!;
  const frame = sceneFrame(scene)!;
  const role = clip.roles[view]!;
  const task = clip.target;
  const decision = result === undefined ? undefined : role.choices[result];
  const choose = (index: number) => {
    setResult(index);
    const key = view + ':' + index;
    setCompared((seen) => seen.includes(key) ? seen : [...seen, key]);
  };
  const watched = () => {
    if (clip.source.kind === 'tactic' && !countedWatch.current) {
      countedWatch.current = true;
      recordPlatformEvent(profile?.id ?? null, { kind: 'tactic', ref: clip.source.id });
    }
    setWatching(false);
  };
  const finish = () => {
    setProgressMax('ak:film:' + clip.id, Date.now());
    setDone(true);
  };
  return <section className="page page-player film-run">
    <a href={href('ogren', 'film')} className="training-back">{lt(LEARNING_LINKS[2]!.title)}</a>
    <h1>{lt(clip.title)}</h1>
    {watching ? <>
      <PlayPlayer play={play} stopAt={clip.source.kind === 'tactic' ? clip.decision : undefined} onStop={watched} />
      <button className="btn btn-primary btn-big" onClick={watched}>{lt(T('Kareyi incele', 'Analyze the frame'))}</button>
    </> : <>
      <section className="card film-analysis">
        <div className="film-controls">
          <button className="btn btn-small" onClick={() => setWatching(true)}><Icon name="replay" size={18} />{lt(T('Tekrar izle', 'Play again'))}</button>
          <div className="seg" role="group" aria-label={t('watch.side')}>
            {clip.roles.map((item, index) => <button key={item.player} aria-pressed={index === view} className={index === view ? 'selected' : ''}
              onClick={() => { setView(index); setResult(undefined); }}>{index === 0 ? t('watch.sideOffense') : t('watch.sideDefense')} · {item.player.slice(1)}</button>)}
          </div>
        </div>
        <h2>{lt(clip.momentQuestion)}</h2>
        <div className="film-frames" role="group" aria-label={lt(T('Karar kareleri', 'Decision frames'))}>
          {frames.map((_, index) => <button className="btn btn-small" key={index} aria-pressed={moment === index}
            onClick={() => setMoment(index)}>{lt(T('Kare', 'Frame'))} {index + 1}</button>)}
        </div>
        {moment !== undefined && <>
          <p className={'feedback ' + (moment === clip.moment ? 'ok' : 'bad')} role="status">{moment === clip.moment ? lt(clip.momentFeedback)
            : lt(T('Pas veya sürüşten önce savunmacıların konumunu tekrar karşılaştır.',
              'Compare defender positions again at the pass or drive.'))}</p>
          {moment !== clip.moment && <SceneCourt scene={frames[moment]!} you={role.player} />}
        </>}
        {moment === clip.moment && <>
          <h2>{lt(clip.targetQuestion)}</h2>
          {task.kind === 'player' ? <>
            <SceneCourt scene={scene} you={role.player} interactiveIds={task.candidates} onPlayerTap={setTarget} />
            <div className="film-frames">
              {task.candidates.map((player) => <button className="btn btn-small" key={player} aria-pressed={target === player}
                onClick={() => setTarget(player)}>{t('academy.roleN', { n: player.slice(1) })}</button>)}
            </div>
          </> : <>
            <SceneCourt scene={scene} you={role.player} onCourtTap={(point) => {
              const index = task.candidates.findIndex(({ at }) => dist(at, point) <= 1.5);
              setTarget(index);
            }} underlay={<g aria-hidden="true">{task.candidates.map(({ at }, index) => <g key={index}>
              <circle className="film-zone" cx={at.x} cy={at.y} r={0.82} />
              <text className="film-zone-label" x={at.x} y={at.y + 0.2}>{index + 1}</text>
            </g>)}</g>} />
            <div className="film-frames">
              {task.candidates.map(({ label }, index) => <button className="btn btn-small" key={index} aria-pressed={target === index}
                onClick={() => setTarget(index)}>{index + 1} · {lt(label)}</button>)}
            </div>
          </>}
          {target !== undefined && <p className={'feedback ' + (target === task.open ? 'ok' : 'bad')} role="status">{target === task.open ? lt(clip.targetFeedback)
            : lt(T('Yardım savunmasının bıraktığı alanı tekrar ara.', 'Look again at the space left by help.'))}</p>}
        </>}
      </section>
      {target === task.open && moment === clip.moment && <section className="card film-compare">
        <h2>{lt(T('Kararları karşılaştır', 'Compare decisions'))}</h2>
        <p>{lt(role.task)}</p>
        <div className="film-alternatives">{role.choices.map((choice, index) => {
          const outcome = simulate(frame, choice.actions).outcomes.at(-1);
          return <button className="btn" key={choice.label.tr} aria-pressed={result === index} onClick={() => choose(index)}>
            {lt(choice.label)}{compared.includes(view + ':' + index) && outcome && <small>{tDyn('academy.branch.' + outcome)}</small>}
          </button>;
        })}</div>
        {decision && <>
          <p className="hint">{lt(decision.note)}</p>
          <BranchView key={view + ':' + result} scene={scene} act={decision.actions} you={role.player} />
        </>}
        {compared.includes(view + ':0') && compared.includes(view + ':1') && !done &&
          <button className="btn btn-primary btn-big" onClick={finish}>{lt(T('Analizi bitir', 'Finish analysis'))}</button>}
        {done && <p className="feedback ok" role="status">{lt(T('Analiz tamamlandı. Aynı kareyi diğer oyuncunun açısından da inceleyebilirsin.',
          'Analysis complete. You can also review the frame from the other player’s perspective.'))}</p>}
      </section>}
    </>}
  </section>;
}
