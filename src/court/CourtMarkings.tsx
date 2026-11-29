import { COURT, MIDLINE_X, THREE_STRAIGHT_END_Y, type CourtKind } from './dimensions';
import type { CourtPalette } from '../state/theme';

const L = COURT.width - COURT.threeSideDist;
const B = COURT.basketFromBaseline;
const PL = MIDLINE_X - COURT.paintWidth / 2;

/** Bir potanın tarafındaki çizgiler (pota y=0 dip çizgisinde, saha +y yönünde). */
function EndMarkings({ pal }: { pal: CourtPalette }) {
  const lw = COURT.lineWidth;
  const three = `M ${COURT.threeSideDist} 0 L ${COURT.threeSideDist} ${THREE_STRAIGHT_END_Y} A ${COURT.threeRadius} ${COURT.threeRadius} 0 0 0 ${L} ${THREE_STRAIGHT_END_Y} L ${L} 0`;
  const r = COURT.restrictedRadius;
  const ftr = COURT.freeThrowCircleRadius;
  const ft = COURT.freeThrowDist;
  return (
    <g fill="none" stroke={pal.line} strokeWidth={lw * 1.6}>
      <path d={three + ' Z'} fill={pal.threeArea} stroke="none" />
      <path d={three} />
      <rect x={PL} y={0} width={COURT.paintWidth} height={ft} fill={pal.paint} />
      {/* Serbest atış çemberi: potaya bakan yarısı kesikli */}
      <path d={`M ${MIDLINE_X - ftr} ${ft} A ${ftr} ${ftr} 0 0 0 ${MIDLINE_X + ftr} ${ft}`} />
      <path d={`M ${MIDLINE_X - ftr} ${ft} A ${ftr} ${ftr} 0 0 1 ${MIDLINE_X + ftr} ${ft}`} strokeDasharray="0.3 0.25" />
      {/* Yasak olmayan bölge (no-charge) yayı */}
      <path d={`M ${MIDLINE_X - r} ${COURT.backboardFromBaseline} L ${MIDLINE_X - r} ${B} A ${r} ${r} 0 0 0 ${MIDLINE_X + r} ${B} L ${MIDLINE_X + r} ${COURT.backboardFromBaseline}`} />
      {/* Pano ve çember */}
      <line x1={MIDLINE_X - COURT.backboardWidth / 2} y1={COURT.backboardFromBaseline} x2={MIDLINE_X + COURT.backboardWidth / 2} y2={COURT.backboardFromBaseline} stroke={pal.rim} strokeWidth={0.1} />
      <line x1={MIDLINE_X} y1={COURT.backboardFromBaseline} x2={MIDLINE_X} y2={B - COURT.rimRadius} stroke={pal.rim} strokeWidth={0.06} />
      <circle cx={MIDLINE_X} cy={B} r={COURT.rimRadius} stroke={pal.rim} strokeWidth={0.07} />
    </g>
  );
}

export function CourtMarkings({ court, pal }: { court: CourtKind; pal: CourtPalette }) {
  const h = court === 'half' ? COURT.halfLength : COURT.length;
  const lw = COURT.lineWidth * 1.6;
  const cr = COURT.centerCircleRadius;
  return (
    <g>
      {pal.floorPattern && (
        <defs>
          <pattern id="parquet" width="1.2" height="0.3" patternUnits="userSpaceOnUse">
            <rect width="1.2" height="0.3" fill={pal.floor} />
            <rect x="0" y="0" width="1.2" height="0.3" fill="none" stroke="#c99257" strokeWidth="0.015" />
            <line x1="0.6" y1="0" x2="0.6" y2="0.15" stroke="#c99257" strokeWidth="0.015" />
            <rect x="0" y="0.15" width="0.6" height="0.15" fill="#e3ad6c" opacity="0.5" />
          </pattern>
        </defs>
      )}
      <rect x={0} y={0} width={COURT.width} height={h} fill={pal.floorPattern ? 'url(#parquet)' : pal.floor} />
      <EndMarkings pal={pal} />
      {court === 'full' && (
        <g transform={`translate(0 ${COURT.length}) scale(1 -1)`}>
          <EndMarkings pal={pal} />
        </g>
      )}
      <g fill="none" stroke={pal.line} strokeWidth={lw}>
        <rect x={0} y={0} width={COURT.width} height={court === 'half' ? COURT.halfLength : COURT.length} />
        <line x1={0} y1={COURT.halfLength} x2={COURT.width} y2={COURT.halfLength} />
        {court === 'half' ? (
          <path d={`M ${MIDLINE_X - cr} ${COURT.halfLength} A ${cr} ${cr} 0 0 1 ${MIDLINE_X + cr} ${COURT.halfLength}`} />
        ) : (
          <circle cx={MIDLINE_X} cy={COURT.halfLength} r={cr} />
        )}
      </g>
    </g>
  );
}
