import { CourtMarkings } from '../../court/CourtMarkings';
import { viewBoxFor } from '../../court/dimensions';
import { useAppState } from '../../state/AppState';
import { paletteFor } from '../../state/theme';
import { holderOf, type MatchState } from '../engine';
import { laneClearance, nearestOpponentDist, teammates } from '../engine/ai';
import type { RendererProps } from './types';

/**
 * Renderer A — Taktik 2D (kuşbakışı). Uygulamanın taktik sahasıyla aynı çizgiler. Taktik
 * göstergeler: pas yolları (yeşil açık / kırmızı kapalı), boştaki oyuncu halkası,
 * savunma eşleşme çizgileri, sanal koçun önerdiği yer.
 */
function PassLanes({ s }: { s: MatchState }) {
  const h = holderOf(s);
  if (!h || s.phase !== 'live') return null;
  return (
    <g pointerEvents="none">
      {teammates(s, h).map((m) => {
        const clear = laneClearance(s, h, m) > 1.0;
        return <line key={m.id} x1={h.pos.x} y1={h.pos.y} x2={m.pos.x} y2={m.pos.y} stroke={clear ? '#16a34a' : '#dc2626'} strokeWidth={0.09} strokeDasharray="0.3 0.2" opacity={0.75} />;
      })}
    </g>
  );
}

export function TacticalRenderer({ state: s, homeColor }: RendererProps) {
  const { settings, profile } = useAppState();
  const pal = paletteFor(settings.theme, profile?.teamColor ?? 'red');
  const vb = viewBoxFor('half');
  const holder = holderOf(s);
  const me = s.players.find((p) => p.human && p.team === 'home');
  return (
    <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="match-canvas tactical" aria-hidden="true">
      <defs>
        <marker id="runArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="#16a34a" />
        </marker>
      </defs>
      <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill={pal.outside} />
      <CourtMarkings court="half" pal={pal} />
      {/* Savunma eşleşmeleri */}
      {s.players.filter((p) => p.team !== s.possession).map((d) => {
        const m = s.players.find((q) => q.id === d.matchup)!;
        return <line key={'m' + d.id} x1={d.pos.x} y1={d.pos.y} x2={m.pos.x} y2={m.pos.y} stroke="#475569" strokeWidth={0.04} opacity={0.5} />;
      })}
      <PassLanes s={s} />
      {s.ball.kind === 'pass' && <line x1={s.ball.start.x} y1={s.ball.start.y} x2={s.ball.end.x} y2={s.ball.end.y} stroke="#f97316" strokeWidth={0.07} strokeDasharray="0.25 0.15" />}
      {s.ghost && <circle cx={s.ghost.x} cy={s.ghost.y} r={0.7} fill="#22c55e" fillOpacity={0.25} stroke="#16a34a" strokeWidth={0.08} strokeDasharray="0.25 0.15" />}
      {s.ghost && me && Math.hypot(s.ghost.x - me.pos.x, s.ghost.y - me.pos.y) > 1.2 && (
        <line x1={me.pos.x} y1={me.pos.y} x2={s.ghost.x} y2={s.ghost.y} stroke="#16a34a" strokeWidth={0.1} strokeDasharray="0.2 0.2" markerEnd="url(#runArrow)" />
      )}
      {/* Perdeler: perdeci etrafında mor çerçeve, takılan savunmacı turuncu */}
      {s.players.filter((p) => p.screen?.state === 'set').map((p) => <rect key={'sc' + p.id} x={p.pos.x - 0.7} y={p.pos.y - 0.7} width={1.4} height={1.4} rx={0.2} fill="none" stroke="#7c3aed" strokeWidth={0.1} />)}
      {s.players.filter((p) => p.hungUntil > s.time).map((p) => <circle key={'hg' + p.id} cx={p.pos.x} cy={p.pos.y} r={0.85} fill="none" stroke="#f97316" strokeWidth={0.08} strokeDasharray="0.15 0.1" />)}
      {s.passOptions.map((o) => {
        const m = s.players.find((q) => q.id === o.to)!;
        return <circle key={'po' + o.to} cx={m.pos.x} cy={m.pos.y} r={0.95} fill="none" stroke={o.open ? '#16a34a' : '#dc2626'} strokeWidth={0.14} />;
      })}
      {s.players.map((p) => {
        const open = p.team === s.possession && holder?.id !== p.id && nearestOpponentDist(s, p) > 2.2;
        const home = p.team === 'home';
        return (
          <g key={p.id} transform={`translate(${p.pos.x} ${p.pos.y})`}>
            {open && <circle r={0.75} fill="none" stroke="#16a34a" strokeWidth={0.1} />}
            {p.human && p.team === 'home' && <circle r={0.68} fill="none" stroke="#facc15" strokeWidth={0.14} />}
            {home ? <circle r={0.48} fill={homeColor} stroke="#fff" strokeWidth={0.08} /> : <rect x={-0.45} y={-0.45} width={0.9} height={0.9} rx={0.12} fill="#1e293b" stroke="#facc15" strokeWidth={0.07} />}
            <text y={0.2} textAnchor="middle" fontSize={0.55} fontWeight={900} fill={home ? '#fff' : '#facc15'}>{p.number}</text>
            <line x1={0} y1={0} x2={p.facing.x * 0.7} y2={p.facing.y * 0.7} stroke={home ? '#fff' : '#facc15'} strokeWidth={0.06} opacity={0.7} />
          </g>
        );
      })}
      <circle cx={s.ballPos.x} cy={s.ballPos.y - Math.min(1.2, s.ballZ * 0.25)} r={0.26 + s.ballZ * 0.03} fill="#ea580c" stroke="#7c2d12" strokeWidth={0.05} />
    </svg>
  );
}
