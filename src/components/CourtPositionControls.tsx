import { boundsFor, type CourtKind } from '../court/dimensions';
import { getLang, t } from '../i18n';
import { clamp, type Point } from '../lib/geom';

const DIRECTIONS = [
  { key: 'ArrowLeft', label: 'court.moveLeft', icon: '←', x: -1, y: 0 },
  { key: 'ArrowUp', label: 'court.moveUp', icon: '↑', x: 0, y: -1 },
  { key: 'ArrowDown', label: 'court.moveDown', icon: '↓', x: 0, y: 1 },
  { key: 'ArrowRight', label: 'court.moveRight', icon: '→', x: 1, y: 0 },
] as const;

export function CourtPositionControls({ court, current, onMove }: { court: CourtKind; current: Point; onMove: (point: Point) => void }) {
  const bounds = boundsFor(court);
  const move = (d: (typeof DIRECTIONS)[number]) => onMove({
    x: clamp(current.x + d.x * 0.5, bounds.minX, bounds.maxX),
    y: clamp(current.y + d.y * 0.5, bounds.minY, bounds.maxY),
  });
  const number = new Intl.NumberFormat(getLang(), { maximumFractionDigits: 1 });
  return <div className="court-position-controls" role="group" aria-label={t('court.movePosition')}
    onKeyDown={(event) => {
      const direction = DIRECTIONS.find((d) => d.key === event.key);
      if (direction) { event.preventDefault(); move(direction); }
    }}>
    {DIRECTIONS.map((direction) => <button type="button" key={direction.key} className="btn" aria-label={t(direction.label)} onClick={() => move(direction)}>
      <span aria-hidden="true">{direction.icon}</span>
    </button>)}
    <output className="sr-only">{t('court.coordinates', { x: number.format(current.x), y: number.format(current.y) })}</output>
  </div>;
}
