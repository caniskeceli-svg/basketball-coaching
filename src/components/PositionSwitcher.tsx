import { POSITIONS, type Position } from '../plays/schema';
import { t, tDyn } from '../i18n';

/** "Sen kaçsın? 1 2 3 4 5": bu ekranda hangi pozisyonun gözünden bakılacağını değiştirir. */
export function PositionSwitcher({ value, onChange }: { value: Position; onChange: (p: Position) => void }) {
  return (
    <div className="pos-switch" role="radiogroup" aria-label={t('positionSwitch.label')}>
      <span>{t('positionSwitch.label')}</span>
      {POSITIONS.map((p) => (
        <button key={p} role="radio" aria-checked={p === value} className={p === value ? 'on' : ''} onClick={() => onChange(p)} title={tDyn(`position.${p}`)} aria-label={tDyn(`position.${p}`)}>
          {p}
        </button>
      ))}
      <small>{tDyn(`position.${value}`)}</small>
    </div>
  );
}
