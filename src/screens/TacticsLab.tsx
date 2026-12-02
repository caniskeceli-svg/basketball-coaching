import { useMemo, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { PlayPlayer } from '../components/PlayPlayer';
import { findBuiltin } from '../plays';
import { useMyPlays } from '../state/myPlays';
import { DEFENSE_IDS, OFFENSE_IDS, type OffenseId, type Play, type PlayerId, type PlayerPositions } from '../plays/schema';
import type { ArrowDraw } from '../court/CourtView';
import type { Point } from '../lib/geom';
import { simulate, laneThreat, VERDICT, type Action } from '../academy/branch';
import { placeManToMan } from '../engine/manToMan';
import { href } from '../lib/router';
import { lt, t, tDyn } from '../i18n';

type Mode = 'move' | 'ball' | 'pass' | 'run' | 'shoot';
type DefMode = 'man' | 'manual' | 'none';
const isOff = (id: string): id is OffenseId => id.startsWith('O');
const LANE = 0.9;

/** Bir taktiğin adımından laboratuvar başlangıcı: oyuncular ve top. */
function initial(play: Play, stepIdx: number): { players: PlayerPositions; holder: OffenseId | null } {
  const st = play.steps[Math.min(stepIdx, play.steps.length - 1)]!;
  const holder = typeof st.ball === 'string' && isOff(st.ball) ? st.ball : null;
  return { players: { ...st.players }, holder };
}

/** Adam adama kural motoru: bütün hücumcular varsa savunmayı yeniden yerleştirir. */
function withManToMan(players: PlayerPositions, holder: OffenseId | null): PlayerPositions {
  if (!holder || !OFFENSE_IDS.every((o) => players[o])) return players;
  const offense = Object.fromEntries(OFFENSE_IDS.map((o) => [o, players[o]!])) as Record<OffenseId, Point>;
  const placed = placeManToMan({ offense, ball: holder });
  const out = { ...players };
  for (const d of DEFENSE_IDS) out[d] = placed[d].pos;
  return out;
}

/** Sıradaki eylemlerin okları (yaklaşık: oyuncuların şimdiki yerinden). */
function queueArrows(actions: Action[], players: PlayerPositions): ArrowDraw[] {
  const pos = { ...players };
  const out: ArrowDraw[] = [];
  actions.forEach((a, i) => {
    if (a.do === 'pass' && pos[a.from] && pos[a.to]) out.push({ key: 'q' + i, type: 'pass', points: [pos[a.from]!, pos[a.to]!] });
    if ((a.do === 'move' || a.do === 'drive') && pos[a.who]) {
      out.push({ key: 'q' + i, type: a.do === 'drive' ? 'dribble' : 'cut', points: [pos[a.who]!, a.to] });
      pos[a.who] = a.to;
    }
  });
  return out;
}

/**
 * Taktik Laboratuvarı: bir taktiğin dizilişini değiştir, topu ver, pas/koşu/sürüş/şut sırası kur
 * ve sonucu gör. Sonuçlar yalnızca uygulamanın kural motorunun hesapladıklarıdır (pas yolu,
 * sürüş yolundaki yardım, şutta savunmacı mesafesi, boşluk); gerçek maç simülasyonu değildir.
 */
export function TacticsLab({ id }: { id: string }) {
  const [mine] = useMyPlays();
  const play = findBuiltin(id) ?? mine.find((p) => p.id === id);
  const [stepIdx, setStepIdx] = useState(0);
  const start = useMemo(() => (play ? initial(play, stepIdx) : null), [play, stepIdx]);
  const [players, setPlayers] = useState<PlayerPositions | null>(null);
  const [holder, setHolder] = useState<OffenseId | null>(null);
  const [actions, setActions] = useState<Action[]>([]);
  const [mode, setMode] = useState<Mode>('move');
  const [defMode, setDefMode] = useState<DefMode>('manual');
  const [sel, setSel] = useState<OffenseId | null>(null);
  const [run, setRun] = useState(0);

  if (!play || !start) {
    return (
      <div className="page">
        <p>{t('watch.notFound')}</p>
        <a className="btn" href={href('izle')}>{t('watch.backToList')}</a>
      </div>
    );
  }
  const basePlayers = players ?? start.players;
  const ball = players ? holder : start.holder;
  const hasDef = DEFENSE_IDS.some((d) => basePlayers[d]);
  const shown: PlayerPositions = defMode === 'none' ? Object.fromEntries(Object.entries(basePlayers).filter(([k]) => isOff(k))) : basePlayers;

  // Sıradaki eylemden sonra top kimde olacak (pas zinciri için).
  const holderAfter = actions.reduce<OffenseId | null>((h, a) => (a.do === 'pass' ? a.to : h), ball);
  const result = run > 0 && actions.length ? simulate({ court: play.court, players: shown, ball: null, holder: ball }, actions) : null;

  const update = (p: PlayerPositions, h: OffenseId | null) => {
    setPlayers(defMode === 'man' ? withManToMan(p, h) : p);
    setHolder(h);
    setRun(0);
  };
  const reset = (idx = stepIdx) => {
    setStepIdx(idx);
    setPlayers(null);
    setHolder(null);
    setActions([]);
    setSel(null);
    setRun(0);
  };
  const setDefense = (m: DefMode) => {
    setDefMode(m);
    if (m === 'man') {
      const p = withManToMan(basePlayers, ball);
      setPlayers(p);
      setHolder(ball);
    }
    setRun(0);
  };
  const onTap = (id: PlayerId) => {
    if (!isOff(id)) return;
    if (mode === 'ball') return update(basePlayers, id);
    if (mode === 'pass' && holderAfter && id !== holderAfter) {
      setActions([...actions, { do: 'pass', from: holderAfter, to: id }]);
      return setRun(0);
    }
    if (mode === 'shoot' && id === holderAfter) {
      setActions([...actions, { do: 'shoot', who: id }]);
      return setRun(0);
    }
    if (mode === 'run') setSel(id);
  };
  const onCourt = (p: Point) => {
    if (mode !== 'run' || !sel) return;
    const a: Action = sel === holderAfter ? { do: 'drive', who: sel, to: p } : { do: 'move', who: sel, to: p };
    setActions([...actions, a]);
    setSel(null);
    setRun(0);
  };
  const onDragEnd = (id: PlayerId, p: Point) => {
    if (mode !== 'move') return;
    const next = { ...basePlayers, [id]: p };
    if (!isOff(id) && defMode === 'man') setDefMode('manual');
    setPlayers(!isOff(id) || defMode !== 'man' ? next : withManToMan(next, ball));
    setHolder(ball);
    setRun(0);
  };

  // Canlı pas yolu göstergesi: top sahibinden her arkadaşa (kural motorunun pas eşiğiyle).
  const lanes = holderAfter && shown[holderAfter] && actions.length === 0
    ? OFFENSE_IDS.filter((o) => o !== holderAfter && shown[o]).map((o) => {
        const th = laneThreat(shown, holderAfter, o);
        return { o, open: !th || th.gap >= LANE };
      })
    : [];
  const ballPt = ball && shown[ball] ? shown[ball]! : null;

  const resultPlay = result ? ({
    id: 'lab', title: '', summary: '', category: 'temel', court: play.court, team: 'offense', difficulty: 1,
    steps: [
      { players: shown, ball, arrows: [], text: t('lab.startState') },
      ...result.steps.map((st) => ({ players: st.players, ball: st.ball, arrows: st.arrows, text: tDyn(`academy.branch.${st.outcome}`) })),
    ],
  } as unknown as Play) : null;

  const MODES: Mode[] = ['move', 'ball', 'pass', 'run', 'shoot'];
  return (
    <div className="page page-player lab">
      <div className="title-row">
        <a className="icon-btn" href={href('izle', play.id)} aria-label={t('common.back')}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </a>
        <h1>{t('lab.title')}</h1>
      </div>
      <p className="hint">{lt(play.title)} · {t('lab.intro')}</p>
      {resultPlay ? (
        <div className={`branch branch-${result!.verdict}`} role="status">
          <PlayPlayer key={run} play={resultPlay} autoPlay compact />
          <ul className="lab-outcomes">
            {result!.outcomes.map((o, i) => <li key={i} className={`v-${VERDICT[o]}`}>{tDyn(`academy.branch.${o}`)}</li>)}
          </ul>
          <button className="btn" onClick={() => setRun(0)}>{t('lab.edit')}</button>
        </div>
      ) : (
        <>
          <div className="court-wrap">
            <CourtView
              court={play.court}
              players={shown}
              ball={ballPt}
              highlightId={sel}
              youLabel={false}
              interactiveIds={Object.keys(shown) as PlayerId[]}
              onPlayerTap={onTap}
              onDragMove={(pid, p) => mode === 'move' && setPlayers({ ...basePlayers, [pid]: p })}
              onDragEnd={onDragEnd}
              onCourtTap={onCourt}
              arrows={queueArrows(actions, shown)}
              underlay={ballPt ? <g pointerEvents="none">{lanes.map(({ o, open }) => <line key={o} x1={ballPt.x} y1={ballPt.y} x2={shown[o]!.x} y2={shown[o]!.y} className={open ? 'lab-lane open' : 'lab-lane closed'} />)}</g> : undefined}
              ariaLabel={t('lab.courtAria')}
            />
          </div>
          <div className="seg lab-modes" role="radiogroup" aria-label={t('lab.mode')}>
            {MODES.map((m) => (
              <button key={m} role="radio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); setSel(null); }}>{tDyn(`lab.modes.${m}`)}</button>
            ))}
          </div>
          <p className="hint" aria-live="polite">{tDyn(`lab.help.${mode}`)}{mode === 'run' && sel ? ' ' + t('lab.pickTarget', { id: sel.slice(1) }) : ''}</p>
          {lanes.length > 0 && <p className="hint">{t('lab.lanesLegend')}</p>}
          {hasDef && (
            <div className="seg lab-modes" role="radiogroup" aria-label={t('lab.defense')}>
              <span>{t('lab.defense')}</span>
              {(['manual', 'man', 'none'] as const).map((m) => (
                <button key={m} role="radio" aria-checked={defMode === m} className={defMode === m ? 'on' : ''} onClick={() => setDefense(m)}>{tDyn(`lab.def.${m}`)}</button>
              ))}
            </div>
          )}
          <ol className="lab-queue">
            {actions.map((a, i) => (
              <li key={i}>{a.do === 'pass' ? t('lab.q.pass', { a: a.from.slice(1), b: a.to.slice(1) }) : a.do === 'shoot' ? t('lab.q.shoot', { a: a.who.slice(1) }) : a.do === 'drive' ? t('lab.q.drive', { a: a.who.slice(1) }) : t('lab.q.move', { a: (a as { who: string }).who.slice(1) })}</li>
            ))}
          </ol>
          <div className="btn-row">
            <button className="btn btn-primary" disabled={!actions.length || !ball} onClick={() => setRun(run + 1)}>{t('lab.run')}</button>
            <button className="btn" disabled={!actions.length} onClick={() => { setActions(actions.slice(0, -1)); setRun(0); }}>{t('lab.undo')}</button>
            <button className="btn" onClick={() => reset()}>{t('lab.reset')}</button>
          </div>
          <label className="lab-step">
            <span>{t('lab.fromStep')}</span>
            <select value={stepIdx} onChange={(e) => reset(Number(e.target.value))}>
              {play.steps.map((_, i) => <option key={i} value={i}>{t('watch.stepN', { n: i + 1 })}</option>)}
            </select>
          </label>
        </>
      )}
      <p className="hint small">{t('lab.honest')}</p>
    </div>
  );
}
