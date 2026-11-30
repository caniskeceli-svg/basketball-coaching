import { useEffect, useMemo, useState } from 'react';
import { CourtView } from '../court/CourtView';
import { buildTimeline, sampleTimeline } from '../anim/timeline';
import { useRafLoop } from '../lib/useRaf';
import { BASE_FORMATION } from '../engine/spots';
import { FIT_OPTIONS, SKILLS, TOUR_PLAYS, ZONES, type Skill, type Zone } from '../learn/positionTour';
import { POSITIONS, offenseIdOf, type Play, type PlayerId, type PlayerPositions, type Position } from '../plays/schema';
import { useAppState } from '../state/AppState';
import { paletteFor } from '../state/theme';
import { lt, t, tDyn } from '../i18n';
import { starsOfPosition } from '../nba/data';
import { Jersey, StarBadges, starColors } from './Favorites';

/** Pozisyonun bölgesi: sahada renkli alan. */
function ZoneShapes({ zones, color }: { zones: Zone[]; color: string }) {
  return (
    <g pointerEvents="none">
      {zones.map((z, i) =>
        z.kind === 'ellipse' ? (
          <ellipse key={i} cx={z.cx} cy={z.cy} rx={z.rx} ry={z.ry} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={0.08} strokeDasharray="0.3 0.2" className="zone-pulse" />
        ) : (
          <rect key={i} x={z.x} y={z.y} width={z.w} height={z.h} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={0.08} strokeDasharray="0.3 0.2" className="zone-pulse" />
        ),
      )}
    </g>
  );
}

/** Bir mini oyunu sürekli döngüde oynatır (adım animasyonu + kısa bekleme). */
function LoopingPlay({ play, highlight, zones }: { play: Play; highlight: PlayerId; zones: Zone[] }) {
  const { settings, profile } = useAppState();
  const pal = paletteFor(settings.theme, profile?.teamColor ?? 'red');
  const [idx, setIdx] = useState(0);
  const [time, setTime] = useState(0);
  const step = play.steps[idx]!;
  const tl = useMemo(() => buildTimeline(idx > 0 ? play.steps[idx - 1]! : null, step), [play, idx, step]);
  const HOLD = 1.5;
  useRafLoop(true, (dt) => {
    const nt = time + dt;
    if (nt >= tl.duration + HOLD) {
      setIdx((idx + 1) % play.steps.length);
      setTime(0);
    } else setTime(nt);
  });
  const frame = sampleTimeline(tl, Math.min(time, tl.duration));
  return (
    <div className="tour-court">
      <CourtView court="half" players={frame.players} ball={frame.ball} arrows={tl.arrows} highlightId={highlight} youLabel={false} underlay={<ZoneShapes zones={zones} color={pal.highlight} />} ariaLabel={lt(play.title)} />
      <p className="tour-caption" aria-live="polite">{lt(step.text)}</p>
    </div>
  );
}

const SKILL_ICON: Record<Skill, string> = {
  dribble: 'M12 4 A4 4 0 1 0 12.01 4 M12 12 V16 M12 18 V20 M10 17 L12 21 L14 17',
  pass: 'M4 12 H18 M14 8 L18 12 L14 16 M4 8 V16',
  shoot: 'M5 19 Q8 4 17 7 M15 5 L17 7 L15 9 M17 13 H21 M19 13 V17',
  drive: 'M4 18 L10 12 L13 15 L20 6 M16 6 H20 V10',
  cut: 'M5 18 L12 11 L12 6 M9 9 L12 6 L15 9 M15 18 L19 14',
  rebound: 'M12 3 A3 3 0 1 0 12.01 3 M6 12 L9 9 H15 L18 12 M9 9 V21 M15 9 V21',
  screen: 'M5 20 V8 M12 20 V8 M19 20 V8 M3 8 H21',
  defend: 'M12 3 L19 6 V12 Q19 18 12 21 Q5 18 5 12 V6 Z',
  talk: 'M4 5 H20 V15 H10 L6 19 V15 H4 Z M8 10 H16',
  post: 'M6 4 H18 M12 4 V9 M9 9 H15 M12 12 A3 3 0 1 0 12.01 12 M12 15 V21',
  run: 'M14 4 A2 2 0 1 0 14.01 4 M8 21 L11 15 L9 11 L14 9 L17 13 H20 M11 15 L15 17 L15 21',
};

function SkillChip({ skill }: { skill: Skill }) {
  return (
    <li className="skill-chip">
      <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true">
        <path d={SKILL_ICON[skill]} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {tDyn(`tour.skills.${skill}`)}
    </li>
  );
}

/** Giriş sayfası: tam diziliş, pozisyonlar sırayla parlar. */
function IntroPage() {
  const [hl, setHl] = useState<Position>(1);
  useEffect(() => {
    const iv = window.setInterval(() => setHl((h) => ((h % 5) + 1) as Position), 1400);
    return () => window.clearInterval(iv);
  }, []);
  const players: PlayerPositions = { ...BASE_FORMATION };
  const labels: Partial<Record<PlayerId, string>> = {};
  for (const n of POSITIONS) labels[offenseIdOf(n)] = tDyn(`position.${n}`);
  return (
    <>
      <h2>{t('tour.intro.title')}</h2>
      <p className="tour-lead">{t('tour.intro.text')}</p>
      <div className="tour-court">
        <CourtView court="half" players={players} ball={{ x: 7.9, y: 8.6 }} highlightId={offenseIdOf(hl)} youLabel={false} labels={labels} ariaLabel={t('tour.intro.title')} />
      </div>
      <p className="hint center">{t('tour.intro.hint')}</p>
    </>
  );
}

/** Pozisyonun NBA yıldızları: efsaneler önce. */
function PositionStars({ n }: { n: Position }) {
  const { profile } = useAppState();
  const stars = [...starsOfPosition(n)].sort((a, b) => (a.era === b.era ? 0 : a.era === 'legend' ? -1 : 1));
  return (
    <section className="tour-block">
      <h3>{t('nba.legends')}</h3>
      <ul className="pos-stars">
        {stars.map((s) => (
          <li key={s.id} className={profile?.favStar === s.id ? 'mine' : ''}>
            <Jersey colors={starColors(s)} number={s.number} size={36} />
            <span>
              <b>{s.name}</b>
              <StarBadges star={s} />
              <small>{tDyn(`nba.stars.${s.id}.move`)}</small>
            </span>
            {profile?.favStar === s.id && <em className="pos-suggest">{t('nba.yours')}</em>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PositionPage({ n }: { n: Position }) {
  const k = `tour.pos.${n}`;
  return (
    <>
      <div className="tour-pos-head">
        <span className="tour-num">{n}</span>
        <span>
          <h2>{tDyn(`${k}.name`)}</h2>
          <small>{tDyn(`${k}.tagline`)}</small>
        </span>
      </div>
      <LoopingPlay key={n} play={TOUR_PLAYS[n]} highlight={offenseIdOf(n)} zones={ZONES[n]} />
      <p className="hint">{t('tour.labels.zone')}</p>
      <section className="tour-block">
        <h3>{t('tour.labels.where')}</h3>
        <p>{tDyn(`${k}.where`)}</p>
      </section>
      <section className="tour-block">
        <h3>{t('tour.labels.does')}</h3>
        <ul className="tour-list">
          <li>{tDyn(`${k}.does1`)}</li>
          <li>{tDyn(`${k}.does2`)}</li>
          <li>{tDyn(`${k}.does3`)}</li>
        </ul>
      </section>
      <section className="tour-block">
        <h3>{t('tour.labels.skills')}</h3>
        <ul className="skill-list">
          {SKILLS[n].map((s) => (
            <SkillChip key={s} skill={s} />
          ))}
        </ul>
      </section>
      <PositionStars n={n} />
      <section className="tour-block">
        <h3>{t('tour.labels.defense')}</h3>
        <p>{tDyn(`${k}.defense`)}</p>
      </section>
      <p className="tour-fact">
        <b>{t('tour.labels.fact')}</b> {tDyn(`${k}.fact`)}
      </p>
    </>
  );
}

function SecretPage() {
  return (
    <div className="tour-secret">
      <h2>{t('tour.secret.title')}</h2>
      <div className="tour-rotate" aria-hidden="true">
        {POSITIONS.map((n) => (
          <span key={n} style={{ animationDelay: `${(n - 1) * 0.35}s` }}>{n}</span>
        ))}
      </div>
      <p className="tour-lead">{t('tour.secret.text1')}</p>
      <p>{t('tour.secret.text2')}</p>
      <p>{t('tour.secret.text3')}</p>
    </div>
  );
}

function FitPage({ value, onChange }: { value: Position | null; onChange: (p: Position) => void }) {
  return (
    <>
      <h2>{t('tour.fit.title')}</h2>
      <p className="tour-lead">{t('tour.fit.question')}</p>
      <div className="choice-list">
        {FIT_OPTIONS.map((o) => (
          <button key={o.key} className={`btn btn-big choice${value === o.position ? ' right' : ''}`} onClick={() => onChange(o.position)} aria-pressed={value === o.position}>
            {tDyn(`tour.fit.options.${o.key}`)}
          </button>
        ))}
      </div>
      {value && (
        <p className="feedback ok" role="status">
          {t('tour.fit.result', { pos: `${value} – ${tDyn(`position.${value}`)}` })}
        </p>
      )}
    </>
  );
}

/**
 * Pozisyonları tanıtan 8 sayfalık tur: diziliş, 5 pozisyon, "önemli sır", "sana hangisi uyar?".
 * onFinish: turdaki öneriyle (varsa) çağrılır.
 */
export function PositionTour({ onFinish, finishLabel, onSkip }: { onFinish: (suggested: Position | null) => void; finishLabel: string; onSkip?: () => void }) {
  const [page, setPage] = useState(0);
  const [suggested, setSuggested] = useState<Position | null>(null);
  const total = 8;
  const last = page === total - 1;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  return (
    <div className="tour">
      <div className="tour-top">
        <span className="step-num">{t('tour.pageN', { n: page + 1, total })}</span>
        {onSkip && !last && (
          <button className="btn btn-small" onClick={onSkip}>{t('tour.skip')}</button>
        )}
      </div>
      <div className="tour-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i === page ? 'on' : i < page ? 'done' : ''} />
        ))}
      </div>
      <div className="tour-page" key={page}>
        {page === 0 && <IntroPage />}
        {page >= 1 && page <= 5 && <PositionPage n={page as Position} />}
        {page === 6 && <SecretPage />}
        {page === 7 && <FitPage value={suggested} onChange={setSuggested} />}
      </div>
      <div className="tour-nav">
        <button className="btn btn-big" onClick={() => setPage(page - 1)} disabled={page === 0}>{t('tour.prev')}</button>
        {last ? (
          <button className="btn btn-primary btn-big" onClick={() => onFinish(suggested)}>{finishLabel}</button>
        ) : (
          <button className="btn btn-primary btn-big" onClick={() => setPage(page + 1)}>{t('tour.next')}</button>
        )}
      </div>
    </div>
  );
}
