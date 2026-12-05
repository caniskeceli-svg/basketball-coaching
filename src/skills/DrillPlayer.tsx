import { useEffect, useMemo, useRef, useState } from 'react';
import { CourtMarkings } from '../court/CourtMarkings';
import { COURT, viewBoxFor } from '../court/dimensions';
import { useAppState } from '../state/AppState';
import { paletteFor } from '../state/theme';
import { t, tDyn } from '../i18n';
import { drillDuration, prepare, stateAt, stepStart, type DrillAnim, type DrillState, type FxState } from './drills';

const R = 0.5;

function Ball({ x, y, h }: { x: number; y: number; h: number }) {
  const r = 0.24 * (1 + h * 0.12);
  return (
    <g className="dr-ball">
      <ellipse cx={x} cy={y + 0.12} rx={0.22} ry={0.09} fill="rgba(0,0,0,0.28)" />
      <g transform={`translate(${x} ${y - h * 0.55})`}>
        <circle r={r} fill="#e8701a" stroke="#7c2d12" strokeWidth={0.04} />
        <path d={`M ${-r} 0 H ${r} M 0 ${-r} V ${r}`} stroke="#5b2108" strokeWidth={0.03} fill="none" />
      </g>
    </g>
  );
}

function Effect({ f }: { f: FxState }) {
  const k = f.age;
  const o = 1 - k;
  switch (f.kind) {
    case 'swish':
      return (
        <g opacity={o}>
          <circle cx={f.x} cy={f.y} r={0.3 + k * 1.1} fill="none" stroke="#f97316" strokeWidth={0.12} />
          <circle cx={f.x} cy={f.y} r={0.2 + k * 0.6} fill="none" stroke="#facc15" strokeWidth={0.08} />
        </g>
      );
    case 'miss':
      return <path opacity={o} d={`M ${f.x - 0.35} ${f.y - 0.35} l 0.7 0.7 M ${f.x + 0.35} ${f.y - 0.35} l -0.7 0.7`} stroke="#ef4444" strokeWidth={0.12} strokeLinecap="round" />;
    case 'check':
      return <path opacity={o} transform={`translate(${f.x} ${f.y - 1.1 - k * 0.4})`} d="M -0.35 0 L -0.1 0.28 L 0.4 -0.3" fill="none" stroke="#22c55e" strokeWidth={0.16} strokeLinecap="round" strokeLinejoin="round" />;
    case 'star':
      return <path opacity={o} transform={`translate(${f.x} ${f.y - 1.2}) scale(${0.6 + k * 0.8})`} d="M 0 -0.6 L 0.18 -0.18 L 0.6 -0.18 L 0.26 0.08 L 0.38 0.52 L 0 0.26 L -0.38 0.52 L -0.26 0.08 L -0.6 -0.18 L -0.18 -0.18 Z" fill="#facc15" stroke="#b45309" strokeWidth={0.04} />;
    case 'soft':
      return <ellipse opacity={o} cx={f.x} cy={f.y + 0.3} rx={0.5 + k * 0.7} ry={0.18 + k * 0.25} fill="none" stroke="#38bdf8" strokeWidth={0.08} />;
    case 'steal':
      return (
        <g opacity={o} stroke="#facc15" strokeWidth={0.1} strokeLinecap="round">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i * Math.PI) / 3;
            const r1 = 0.3 + k * 0.4;
            const r2 = 0.6 + k * 0.6;
            return <line key={i} x1={f.x + Math.cos(a) * r1} y1={f.y + Math.sin(a) * r1} x2={f.x + Math.cos(a) * r2} y2={f.y + Math.sin(a) * r2} />;
          })}
        </g>
      );
    default:
      return <circle opacity={o} cx={f.x} cy={f.y} r={0.25 + k * 0.5} fill="none" stroke="#e2e8f0" strokeWidth={0.07} />;
  }
}

/** Çalışmanın geçtiği bölgeye yakınlaştırılmış görünüm kutusu (oyuncular telefonda okunur kalsın). */
function cropFor(d: DrillAnim) {
  const full = viewBoxFor('half');
  const pts: (readonly [number, number])[] = [[7.5, 1.2], ...(d.cones ?? []), ...(d.wall ?? []), ...(d.signAt ? [d.signAt] : [])];
  for (const f of d.frames) {
    for (const v of Object.values(f.at ?? {})) if (v) pts.push(v);
    if (Array.isArray(f.ball)) pts.push(f.ball as readonly [number, number]);
  }
  const pad = 1.8;
  let x0 = Math.min(...pts.map((q) => q[0])) - pad;
  let x1 = Math.max(...pts.map((q) => q[0])) + pad;
  let y0 = Math.min(...pts.map((q) => q[1])) - pad;
  let y1 = Math.max(...pts.map((q) => q[1])) + pad;
  const grow = (lo: number, hi: number, min: number): [number, number] => (hi - lo >= min ? [lo, hi] : [(lo + hi) / 2 - min / 2, (lo + hi) / 2 + min / 2]);
  [x0, x1] = grow(x0, x1, 8);
  [y0, y1] = grow(y0, y1, Math.max(6.5, (x1 - x0) * 0.75));
  [x0, x1] = grow(x0, x1, (y1 - y0) * 0.9);
  const cx = Math.max(full.x, Math.min(x0, full.x + full.w - (x1 - x0)));
  const cy = Math.max(full.y, Math.min(y0, full.y + full.h - (y1 - y0)));
  const w = Math.min(full.w, x1 - x0);
  const h = Math.min(full.h, y1 - y0);
  return { x: cx, y: cy, w, h };
}

function Scene({ d, s, jersey }: { d: DrillAnim; s: DrillState; jersey: string }) {
  const { profile, settings } = useAppState();
  const pal = paletteFor(settings.theme, profile?.teamColor ?? 'red');
  const vb = useMemo(() => cropFor(d), [d]);
  const p = s.actors.find((a) => a.id === 'p');
  const speaker = s.actors.find((a) => a.id === s.sayOn);
  const trail = useMemo(() => d.frames.filter((f) => f.at?.p).map((f) => f.at!.p!.join(',')).join(' '), [d]);
  return (
    <svg className="dr-svg" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} aria-hidden="true">
      <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill={pal.outside} />
      <rect x={0} y={0} width={COURT.width} height={COURT.halfLength} fill={pal.floor} />
      <CourtMarkings court="half" pal={pal} />
      <polyline points={trail} fill="none" stroke={pal.arrow} strokeWidth={0.06} strokeDasharray="0.2 0.25" opacity={0.45} />
      {d.wall && <line x1={d.wall[0][0]} y1={d.wall[0][1]} x2={d.wall[1][0]} y2={d.wall[1][1]} stroke="#64748b" strokeWidth={0.3} strokeLinecap="round" />}
      {d.wall && <circle cx={d.wall[0][0] - 0.05} cy={(d.wall[0][1] + d.wall[1][1]) / 2} r={0.35} fill="none" stroke="#ef4444" strokeWidth={0.08} />}
      {d.cones?.map((c, i) => (
        <g key={i} transform={`translate(${c[0]} ${c[1]})`}>
          <path d="M 0 -0.32 L 0.28 0.2 L -0.28 0.2 Z" fill="#f97316" stroke="#9a3412" strokeWidth={0.04} />
          {d.coneLabels?.[i] && <text y={0.75} textAnchor="middle" fontSize={0.5} fontWeight={900} fill={pal.line}>{d.coneLabels[i]}</text>}
        </g>
      ))}
      {d.signAt && s.sign && (
        <g transform={`translate(${d.signAt[0]} ${d.signAt[1]})`}>
          <rect x={-0.45} y={-0.45} width={0.9} height={0.9} rx={0.12} fill="#fef08a" stroke="#a16207" strokeWidth={0.05} />
          <text y={0.2} textAnchor="middle" fontSize={0.6} fontWeight={900} fill="#713f12">{s.sign}</text>
        </g>
      )}
      {p && s.look && <line x1={p.x} y1={p.y} x2={s.look[0]} y2={s.look[1]} stroke="#facc15" strokeWidth={0.06} strokeDasharray="0.15 0.15" />}
      {s.actors.map((a) => {
        const scale = 1 + a.lift * 0.3;
        const me = a.id === 'p';
        const fill = me ? pal.offenseFill : a.id === 'd' ? pal.defenseFill : '#94a3b8';
        const stroke = me ? pal.offenseStroke : a.id === 'd' ? pal.defenseStroke : '#475569';
        const text = me ? pal.offenseText : a.id === 'd' ? pal.defenseText : '#0f172a';
        return (
          <g key={a.id}>
            <ellipse cx={a.x} cy={a.y + 0.35} rx={0.42 / scale} ry={0.14 / scale} fill="rgba(0,0,0,0.25)" />
            <g transform={`translate(${a.x} ${a.y - a.lift * 0.5}) scale(${scale})`}>
              {a.crouch && <ellipse rx={R * 1.45} ry={R * 0.55} fill={fill} opacity={0.35} />}
              <circle r={R} fill={fill} stroke={stroke} strokeWidth={0.07} />
              <text y={0.17} textAnchor="middle" fontSize={0.45} fontWeight={900} fill={text}>{me ? jersey : a.id === 'd' ? 'X' : a.id.toUpperCase()}</text>
            </g>
          </g>
        );
      })}
      {p && s.pulse && <circle cx={p.x} cy={p.y} r={R + 0.25} fill="none" stroke="#38bdf8" strokeWidth={0.07} className="dr-pulse" />}
      {p && s.timer !== null && (
        <circle cx={p.x} cy={p.y} r={R + 0.18} fill="none" stroke="#22c55e" strokeWidth={0.1} pathLength={1} strokeDasharray={`${s.timer} 1`} transform={`rotate(-90 ${p.x} ${p.y})`} />
      )}
      {s.ball && <Ball {...s.ball} />}
      {s.fx.map((f, i) => <Effect key={i} f={f} />)}
      {speaker && s.say && (
        <g transform={`translate(${speaker.x} ${speaker.y - 1.35})`}>
          <rect x={-1.5} y={-0.45} width={3} height={0.8} rx={0.3} fill="#fff" stroke="#0f172a" strokeWidth={0.05} />
          <text y={0.13} textAnchor="middle" fontSize={0.42} fontWeight={900} fill="#0f172a">{s.say === 'echo' ? s.sign : tDyn(`skills.anim.say.${s.say}`)}</text>
        </g>
      )}
    </svg>
  );
}

/**
 * Animasyonlu çalışma gösterimi: oynat/duraklat, yavaş, baştan ve adım noktaları.
 * Bir tur sonuna kadar oynayınca `onWatched` çağrılır. Hareket azaltma açıksa duraklatılmış başlar.
 */
export function DrillPlayer({ drill, onWatched }: { drill: DrillAnim; onWatched?: () => void }) {
  const { profile } = useAppState();
  const prep = useMemo(() => prepare(drill), [drill]);
  const total = drillDuration(drill);
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const [slow, setSlow] = useState(false);
  const [watched, setWatched] = useState(false);
  const timeRef = useRef(0);
  const played = useRef(0);
  const cb = useRef(onWatched);
  cb.current = onWatched;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000) * (slow ? 0.5 : 1);
      last = now;
      timeRef.current += dt;
      played.current += dt;
      if (played.current >= total - 0.05 && !watched) {
        setWatched(true);
        cb.current?.();
      }
      setTime(timeRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, slow, total, watched]);

  const seek = (s: number) => {
    timeRef.current = s;
    setTime(s);
  };
  const s = stateAt(drill, prep, time);
  const loopT = ((time % total) + total) % total;
  return (
    <figure className="dr" data-drill={drill.id} data-watched={watched || undefined}>
      <div className="dr-stage">
        <Scene d={drill} s={s} jersey={profile?.jersey || '7'} />
      </div>
      <div className="dr-progress" aria-hidden="true"><i style={{ width: `${(loopT / total) * 100}%` }} /></div>
      <figcaption className="dr-caption" aria-live="polite">
        <b>{s.step + 1}/{drill.steps}</b> {tDyn(`skills.anim.${drill.id}.s${s.step}`)}
      </figcaption>
      <div className="dr-controls">
        <button className="btn btn-small" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>{playing ? t('skills.train.pause') : t('skills.train.play')}</button>
        <button className="btn btn-small" onClick={() => seek(0)}>{t('skills.train.restart')}</button>
        <button className="btn btn-small" aria-pressed={slow} onClick={() => setSlow((x) => !x)}>{t('skills.train.slow')}</button>
      </div>
      <ol className="dr-steps">
        {Array.from({ length: drill.steps }, (_, i) => (
          <li key={i} className={i === s.step ? 'on' : ''}>
            <button onClick={() => seek(stepStart(drill, prep, i))}>{tDyn(`skills.anim.${drill.id}.s${i}`)}</button>
          </li>
        ))}
      </ol>
    </figure>
  );
}
