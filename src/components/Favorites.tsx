import { POSITIONS } from '../plays/schema';
import { TEAMS, starById, starsOfPosition, teamById, type Star } from '../nba/data';
import { t, tDyn } from '../i18n';

/** Forma çizimi: takım renkleri ve numara (logo yok). */
export function Jersey({ colors, number, size = 56 }: { colors: [string, string]; number: string; size?: number }) {
  const [main, trim] = colors;
  const light = isLight(main);
  return (
    <svg viewBox="0 0 64 72" width={size} height={size * 1.125} aria-hidden="true" className="jersey">
      <path d="M 18 4 Q 32 14 46 4 L 58 10 Q 54 24 52 30 L 52 68 Q 32 72 12 68 L 12 30 Q 10 24 6 10 Z" fill={main} stroke={trim} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 22 5 Q 32 16 42 5" fill="none" stroke={trim} strokeWidth={3} />
      <text x={32} y={52} textAnchor="middle" fontSize={number.length > 1 ? 24 : 28} fontWeight={900} fill={light ? '#111827' : '#ffffff'} stroke={trim} strokeWidth={0.8}>
        {number}
      </text>
    </svg>
  );
}

function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

export const starColors = (s: Star): [string, string] => teamById(s.team)?.colors ?? ['#334155', '#f97316'];

export function StarBadges({ star }: { star: Star }) {
  return (
    <span className="star-badges">
      <em className={`badge-era ${star.era}`}>{t(star.era === 'legend' ? 'nba.legend' : 'nba.now')}</em>
      {star.turkish && <em className="badge-tr">{t('nba.turkish')}</em>}
    </span>
  );
}

export type Favs = { favStar: string | null; favTeam: string | null };

/** Yıldız ve takım seçici. Yıldız seçilince takım boşsa yıldızın takımı önerilir. */
export function FavoritePicker({ value, onChange }: { value: Favs; onChange: (v: Favs) => void }) {
  const star = starById(value.favStar);
  return (
    <div className="fav-picker">
      <section>
        <h2>{t('nba.starLabel')}</h2>
        {POSITIONS.map((n) => (
          <div key={n} className="fav-group">
            <h3>{n} – {tDyn(`position.${n}`)}</h3>
            <div className="star-grid">
              {starsOfPosition(n).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`star-btn${value.favStar === s.id ? ' selected' : ''}`}
                  aria-pressed={value.favStar === s.id}
                  onClick={() => onChange({ favStar: s.id, favTeam: value.favTeam ?? s.team })}
                >
                  <Jersey colors={starColors(s)} number={s.number} size={40} />
                  <span>
                    <b>{s.name}</b>
                    <StarBadges star={s} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2>{t('nba.teamLabel')}</h2>
        {!star && !value.favTeam && <p className="hint">{t('nba.chooseStarFirst')}</p>}
        <div className="team-grid">
          {TEAMS.map((tm) => (
            <button
              key={tm.id}
              type="button"
              className={`team-btn${value.favTeam === tm.id ? ' selected' : ''}`}
              aria-pressed={value.favTeam === tm.id}
              onClick={() => onChange({ ...value, favTeam: tm.id })}
              style={{ ['--team-a' as string]: tm.colors[0], ['--team-b' as string]: tm.colors[1] }}
            >
              <i className="team-stripe" aria-hidden="true" />
              <span>
                <small>{tm.city}</small>
                <b>{tm.name}</b>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

