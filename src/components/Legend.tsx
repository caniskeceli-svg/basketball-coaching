import { ArrowShape } from '../court/ArrowShape';
import { paletteFor } from '../state/theme';
import { useAppState } from '../state/AppState';
import { t, type TKey } from '../i18n';
import { Modal } from './Modal';
import type { ArrowType } from '../plays/schema';

const ROWS: { type: ArrowType; key: TKey }[] = [
  { type: 'cut', key: 'legend.cut' },
  { type: 'pass', key: 'legend.pass' },
  { type: 'dribble', key: 'legend.dribble' },
  { type: 'screen', key: 'legend.screen' },
];

export function Legend({ onClose }: { onClose: () => void }) {
  const { settings, profile } = useAppState();
  const pal = paletteFor(settings.theme, profile?.teamColor ?? 'red');
  const coach = pal.glyphs === 'coach';
  return (
    <Modal title={t('legend.title')} onClose={onClose}>
      <ul className="legend-list">
        {ROWS.map((r) => (
          <li key={r.type}>
            <svg viewBox="0 0 4 1" width={120} height={30} aria-hidden="true">
              <rect width="4" height="1" fill={pal.floor} rx="0.15" />
              <ArrowShape type={r.type} points={[{ x: 0.3, y: 0.5 }, { x: 3.6, y: 0.5 }]} color={pal.arrow} startTrim={0} endTrim={0} width={0.08} />
            </svg>
            <span>{t(r.key)}</span>
          </li>
        ))}
        <li>
          <svg viewBox="0 0 4 1" width={120} height={30} aria-hidden="true">
            <rect width="4" height="1" fill={pal.floor} rx="0.15" />
            {coach ? (
              <>
                <circle cx="1" cy="0.5" r="0.33" fill="#fff" stroke={pal.offenseStroke} strokeWidth="0.05" />
                <text x="1" y="0.63" fontSize="0.38" textAnchor="middle" fontWeight="700">1</text>
                <path d="M 2.75 0.25 L 3.25 0.75 M 2.75 0.75 L 3.25 0.25" stroke={pal.defenseStroke} strokeWidth="0.07" />
              </>
            ) : (
              <>
                <circle cx="1" cy="0.5" r="0.36" fill={pal.offenseFill} stroke="#fff" strokeWidth="0.05" />
                <text x="1" y="0.63" fontSize="0.38" textAnchor="middle" fill="#fff" fontWeight="800">1</text>
                <circle cx="3" cy="0.5" r="0.36" fill={pal.defenseFill} stroke="#fff" strokeWidth="0.05" />
                <text x="3" y="0.63" fontSize="0.38" textAnchor="middle" fill="#fff" fontWeight="800">1</text>
              </>
            )}
          </svg>
          <span>{t(coach ? 'legend.playersCoach' : 'legend.playersKid')}</span>
        </li>
        <li>
          <svg viewBox="0 0 4 1" width={120} height={30} aria-hidden="true">
            <rect width="4" height="1" fill={pal.floor} rx="0.15" />
            <circle cx="2" cy="0.5" r="0.3" fill={pal.ball} stroke="#7c2d12" strokeWidth="0.04" />
          </svg>
          <span>{t('legend.ball')}</span>
        </li>
        <li>
          <svg viewBox="0 0 4 1" width={120} height={30} aria-hidden="true">
            <rect width="4" height="1" fill={pal.floor} rx="0.15" />
            <circle cx="2" cy="0.5" r="0.45" fill={pal.highlight} opacity="0.4" />
            <circle cx="2" cy="0.5" r="0.3" fill={pal.offenseFill} stroke={pal.highlight} strokeWidth="0.08" />
          </svg>
          <span>{t('legend.you')}</span>
        </li>
      </ul>
    </Modal>
  );
}
