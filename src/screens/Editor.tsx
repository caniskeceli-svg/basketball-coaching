import { useMemo, useState } from 'react';
import { CourtView, type ArrowDraw } from '../court/CourtView';
import { buildTimeline, finalFrame } from '../anim/timeline';
import { PlayPlayer } from '../components/PlayPlayer';
import { CourtPositionControls } from '../components/CourtPositionControls';
import { ShareButtons } from '../components/ShareButtons';
import { Icon } from '../components/Icon';
import * as ops from '../editor/ops';
import { dist, type Point } from '../lib/geom';
import { CATEGORIES, PLAYER_IDS, isOffense, playSchema, type ArrowType, type Category, type Play, type PlayerId } from '../plays/schema';
import { highlightFor, useAppState } from '../state/AppState';
import { saveMyPlay } from '../state/myPlays';
import { writeJSON } from '../state/storage';
import { lt, t, tDyn, type TKey } from '../i18n';

type Tool = 'move' | 'ball' | 'pass' | 'cut' | 'dribble' | 'screen';
const TOOLS: { id: Tool; label: TKey; arrow?: ArrowType }[] = [
  { id: 'move', label: 'editor.tool.move' },
  { id: 'ball', label: 'editor.tool.ball' },
  { id: 'pass', label: 'editor.tool.pass', arrow: 'pass' },
  { id: 'cut', label: 'editor.tool.cut', arrow: 'cut' },
  { id: 'dribble', label: 'editor.tool.dribble', arrow: 'dribble' },
  { id: 'screen', label: 'editor.tool.screen', arrow: 'screen' },
];
const NEEDS_PREV: Tool[] = ['pass', 'cut', 'dribble', 'screen'];

type Hist = { past: Play[]; present: Play; future: Play[] };

export const DRAFT_KEY = 'editorDraft';

export function Editor({ initial }: { initial: Play }) {
  const { profile } = useAppState();
  const [hist, setHist] = useState<Hist>({ past: [], present: initial, future: [] });
  const [stepIdx, setStepIdx] = useState(0);
  const [tool, setTool] = useState<Tool>('move');
  const [drag, setDrag] = useState<{ id: PlayerId; p: Point } | null>(null);
  const [passer, setPasser] = useState<PlayerId | null>(null);
  const [picked, setPicked] = useState<PlayerId | null>(null);
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(false);
  const play = hist.present;
  const i = Math.min(stepIdx, play.steps.length - 1);
  const step = play.steps[i]!;

  const commit = (next: Play) => {
    if (next === play) return;
    setHist((h) => ({ past: [...h.past.slice(-99), h.present], present: next, future: [] }));
    writeJSON(DRAFT_KEY, next);
    setSaved(false);
  };
  const undo = () =>
    setHist((h) => {
      const prev = h.past[h.past.length - 1];
      if (!prev) return h;
      writeJSON(DRAFT_KEY, prev);
      return { past: h.past.slice(0, -1), present: prev, future: [h.present, ...h.future] };
    });
  const redo = () =>
    setHist((h) => {
      const [nx, ...rest] = h.future;
      if (!nx) return h;
      writeJSON(DRAFT_KEY, nx);
      return { past: [...h.past, h.present], present: nx, future: rest };
    });

  // Ekranda gösterilecek adım (sürükleme sırasında geçici konumla).
  const shownStep = useMemo(() => {
    if (!drag || tool === 'pass') return step;
    return { ...step, players: { ...step.players, [drag.id]: drag.p } };
  }, [step, drag, tool]);
  const tl = useMemo(() => buildTimeline(i > 0 ? play.steps[i - 1]! : null, shownStep), [play, i, shownStep]);
  const frame = finalFrame(shownStep);
  const arrows: ArrowDraw[] = [...tl.arrows];
  if (drag && tool === 'pass') {
    const from = step.players[drag.id];
    if (from) arrows.push({ key: 'preview', type: 'pass', points: [from, drag.p] });
  }

  const ids = PLAYER_IDS.filter((id) => step.players[id]);
  const selected = picked && step.players[picked] ? picked : null;
  const canMove = tool !== 'pass' && tool !== 'ball';
  const toolDisabled = (tl: Tool) => i === 0 && NEEDS_PREV.includes(tl);

  const onDragMove = (id: PlayerId, p: Point) => setDrag({ id, p });
  const onDragEnd = (id: PlayerId, p: Point) => {
    setDrag(null);
    if (tool === 'pass') {
      const target = ids.filter((o) => o !== id).sort((a, b) => dist(step.players[a]!, p) - dist(step.players[b]!, p))[0];
      if (target && dist(step.players[target]!, p) < 1.8) commit(ops.addPass(play, i, id, target));
      return;
    }
    if (tool === 'cut' || tool === 'dribble' || tool === 'screen') commit(ops.moveWithArrow(play, i, id, p, tool));
    else commit(ops.setPlayerPos(play, i, id, p));
  };
  const onTap = (id: PlayerId) => {
    if (tool === 'ball') commit(ops.setBall(play, i, step.ball === id ? null : id));
    else if (tool === 'pass' && i > 0) {
      if (!passer) setPasser(id);
      else {
        commit(ops.addPass(play, i, passer, id));
        setPasser(null);
      }
    } else if (canMove) setPicked(id);
  };

  const save = () => {
    const final = { ...play, title: lt(play.title).trim() ? play.title : t('editor.untitled') };
    const r = playSchema.safeParse(final);
    if (!r.success) return;
    saveMyPlay(r.data);
    commit(r.data);
    setSaved(true);
  };

  const hl = highlightFor(profile, play.team);
  const labels: Partial<Record<PlayerId, string>> = {};
  if (passer) labels[passer] = t('editor.passTo');

  if (preview) {
    return (
      <div className="page page-player">
        <div className="title-row">
          <button className="btn" onClick={() => setPreview(false)}>
            <Icon name="back" /> {t('editor.backToEdit')}
          </button>
        </div>
        <PlayPlayer play={play} />
      </div>
    );
  }

  return (
    <div className="page page-player editor">
      <div className="editor-top">
        <input className="title-input" value={lt(play.title)} maxLength={60} placeholder={t('editor.titlePlaceholder')} onChange={(e) => commit({ ...play, title: e.target.value })} aria-label={t('editor.title')} />
        <button className="icon-btn" onClick={undo} disabled={!hist.past.length} aria-label={t('editor.undo')}>
          <Icon name="undo" />
        </button>
        <button className="icon-btn" onClick={redo} disabled={!hist.future.length} aria-label={t('editor.redo')}>
          <Icon name="redo" />
        </button>
      </div>
      <div className="toolbar" role="toolbar" aria-label={t('editor.tools')}>
        {TOOLS.map((tl) => (
          <button key={tl.id} className={tool === tl.id ? 'selected' : ''} aria-pressed={tool === tl.id} disabled={toolDisabled(tl.id)} onClick={() => { setTool(tl.id); setPasser(null); }}>
            {tl.arrow ? (
              <svg viewBox="0 0 3 1" width="34" height="14" aria-hidden="true">
                <ToolArrow type={tl.arrow} />
              </svg>
            ) : (
              <Icon name={tl.id === 'move' ? 'draw' : 'ball'} size={18} />
            )}
            <span>{t(tl.label)}</span>
          </button>
        ))}
      </div>
      <p className="hint tool-hint">{i === 0 && tool === 'move' ? t('editor.hintFirst') : tDyn(`editor.hint.${tool}`)}</p>
      <div className="player">
        <div className="court-wrap">
          <CourtView
            court={play.court}
            players={frame.players}
            ball={frame.ball}
            arrows={arrows}
            highlightId={selected ?? hl}
            labels={labels}
            interactiveIds={ids}
            onPlayerTap={onTap}
            onCourtTap={canMove && selected ? (point) => onDragEnd(selected, point) : undefined}
            onDragMove={onDragMove}
            onDragEnd={onDragEnd}
            ariaLabel={t('editor.courtAria')}
          />
        </div>
        <details className="editor-position">
          <summary>{t('editor.playerControls')}</summary>
          <div className="court-answer-tools" role="group" aria-label={t('editor.playerControls')}>
            {ids.map((id) => <button type="button" key={id} className="btn" aria-pressed={canMove ? selected === id : tool === 'pass' ? passer === id : step.ball === id}
              onClick={() => onTap(id)}>
              {t(isOffense(id) ? 'court.playerNumber' : 'court.defenderNumber', { n: id.slice(1) })}
            </button>)}
          </div>
          {selected && canMove && <CourtPositionControls court={play.court} current={step.players[selected]!} onMove={(point) => onDragEnd(selected, point)} />}
        </details>
        <div className="step-bar">
          <button className="icon-btn" onClick={() => setStepIdx(Math.max(0, i - 1))} disabled={i === 0} aria-label={t('watch.prev')}>
            <Icon name="left" />
          </button>
          <b>{t('watch.stepOf', { n: i + 1, total: play.steps.length })}</b>
          <button className="icon-btn" onClick={() => setStepIdx(Math.min(play.steps.length - 1, i + 1))} disabled={i >= play.steps.length - 1} aria-label={t('watch.next')}>
            <Icon name="right" />
          </button>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => { commit(ops.addStepAfter(play, i)); setStepIdx(i + 1); }} disabled={play.steps.length >= ops.MAX_STEPS}>
            <Icon name="plus" /> {t('editor.addStep')}
          </button>
          <button className="btn" onClick={() => { commit(ops.deleteStep(play, i)); setStepIdx(Math.max(0, i - 1)); }} disabled={play.steps.length <= 1}>
            <Icon name="trash" /> {t('editor.deleteStep')}
          </button>
          <button className="btn" onClick={() => { commit(ops.moveStep(play, i, -1)); setStepIdx(i - 1); }} disabled={i === 0} aria-label={t('editor.moveLeft')}>
            <Icon name="left" />
          </button>
          <button className="btn" onClick={() => { commit(ops.moveStep(play, i, 1)); setStepIdx(i + 1); }} disabled={i >= play.steps.length - 1} aria-label={t('editor.moveRight')}>
            <Icon name="right" />
          </button>
        </div>
        <label className="field">
          <span>{t('editor.stepText')}</span>
          <textarea value={lt(step.text)} maxLength={200} placeholder={t('editor.stepTextPlaceholder')} onChange={(e) => commit(ops.setStepText(play, i, e.target.value))} />
        </label>
        {step.arrows.length > 0 && (
          <ul className="arrow-list">
            {step.arrows.map((a, k) => (
              <li key={k}>
                <span>
                  {a.order ?? 1}. {tDyn(`editor.tool.${a.type}`)}: {a.from.slice(isOffense(a.from) ? 1 : 0).replace('D', 'X')}
                  {typeof a.to === 'string' ? ` → ${a.to.slice(1)}` : ''}
                </span>
                <button className="icon-btn" onClick={() => commit(ops.removeArrow(play, i, k))} aria-label={t('editor.deleteArrow')}>
                  <Icon name="trash" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <details className="card">
          <summary>{t('editor.details')}</summary>
          <label className="field">
            <span>{t('editor.summary')}</span>
            <input value={lt(play.summary)} maxLength={140} onChange={(e) => commit({ ...play, summary: e.target.value })} />
          </label>
          <label className="field">
            <span>{t('editor.category')}</span>
            <select value={play.category} onChange={(e) => commit({ ...play, category: e.target.value as Category })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{tDyn(`category.${c}`)}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t('editor.team')}</span>
            <select value={play.team} onChange={(e) => commit({ ...play, team: e.target.value as Play['team'] })}>
              <option value="offense">{t('editor.teamOffense')}</option>
              <option value="defense">{t('editor.teamDefense')}</option>
            </select>
          </label>
          <label className="field">
            <span>{t('editor.difficulty')}</span>
            <select value={play.difficulty} onChange={(e) => commit({ ...play, difficulty: Number(e.target.value) as 1 })}>
              {[1, 2, 3].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <button className="btn" onClick={() => commit(ops.toggleDefense(play))}>
            {ops.hasDefense(play) ? t('editor.removeDefense') : t('editor.addDefense')}
          </button>
        </details>
        <div className="btn-row">
          <button className="btn btn-primary" onClick={save}>
            <Icon name="check" /> {t('common.save')}
          </button>
          <button className="btn" onClick={() => setPreview(true)}>
            <Icon name="play" /> {t('editor.preview')}
          </button>
        </div>
        {saved && <p className="toast" role="status">{t('editor.saved')}</p>}
        <h2>{t('share.title')}</h2>
        <ShareButtons play={play} personal />
      </div>
    </div>
  );
}

function ToolArrow({ type }: { type: ArrowType }) {
  const c = 'currentColor';
  if (type === 'pass') return <path d="M0.2 0.5 H2.4 M2.4 0.25 L2.85 0.5 L2.4 0.75 Z" stroke={c} strokeWidth="0.12" strokeDasharray="0.25 0.18" fill={c} />;
  if (type === 'dribble') return <path d="M0.2 0.5 L0.5 0.25 L0.8 0.75 L1.1 0.25 L1.4 0.75 L1.7 0.25 L2 0.5 H2.4 M2.4 0.25 L2.85 0.5 L2.4 0.75 Z" stroke={c} strokeWidth="0.12" fill="none" />;
  if (type === 'screen') return <path d="M0.2 0.5 H2.7 M2.7 0.15 V0.85" stroke={c} strokeWidth="0.14" fill="none" />;
  return <path d="M0.2 0.5 H2.4 M2.4 0.25 L2.85 0.5 L2.4 0.75 Z" stroke={c} strokeWidth="0.12" fill={c} />;
}
