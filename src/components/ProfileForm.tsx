import { useState } from 'react';
import { POSITIONS, type Position } from '../plays/schema';
import { TEAM_COLORS, TEAM_COLOR_IDS } from '../state/theme';
import type { ProfileInput as Profile } from '../state/AppState';
import { t, tDyn } from '../i18n';

export function ProfileForm({ initial, submitLabel, onSubmit }: { initial: Profile | null; submitLabel: string; onSubmit: (p: Profile) => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [jersey, setJersey] = useState(initial?.jersey ?? '');
  const [position, setPosition] = useState<Position | null | undefined>(initial ? initial.position : null);
  const [teamColor, setTeamColor] = useState(initial?.teamColor ?? 'red');
  const ready = position !== undefined;
  return (
    <form
      className="profile-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onSubmit({ name: name.trim(), jersey: jersey.trim(), position, teamColor });
      }}
    >
      <label className="field">
        <span>{t('profile.name')}</span>
        <input value={name} maxLength={24} autoComplete="off" onChange={(e) => setName(e.target.value)} placeholder={t('profile.namePlaceholder')} />
      </label>
      <label className="field">
        <span>{t('profile.jersey')}</span>
        <input value={jersey} inputMode="numeric" maxLength={2} onChange={(e) => setJersey(e.target.value.replace(/\D/g, ''))} placeholder="7" />
      </label>
      <fieldset className="field">
        <legend>{t('profile.position')}</legend>
        <p className="hint">{t('profile.positionHint')}</p>
        <div className="pos-grid">
          <button type="button" className={`pos-btn pos-unknown${position === null ? ' selected' : ''}`} onClick={() => setPosition(null)} aria-pressed={position === null}>
            <b>1–5</b>
            <span>{t('profile.dontKnow')}</span>
          </button>
          {POSITIONS.map((p) => (
            <button type="button" key={p} className={`pos-btn${position === p ? ' selected' : ''}`} onClick={() => setPosition(p)} aria-pressed={position === p}>
              <b>{p}</b>
              <span>{tDyn(`position.${p}`)}</span>
            </button>
          ))}

        </div>
      </fieldset>
      <fieldset className="field">
        <legend>{t('profile.teamColor')}</legend>
        <div className="color-row">
          {TEAM_COLOR_IDS.map((c) => (
            <button
              type="button"
              key={c}
              className={`swatch${teamColor === c ? ' selected' : ''}`}
              style={{ background: TEAM_COLORS[c].main }}
              onClick={() => setTeamColor(c)}
              aria-label={tDyn(`colors.${c}`)}
              aria-pressed={teamColor === c}
            />
          ))}
        </div>
      </fieldset>
      <p className="hint">{t('profile.privacy')}</p>
      <button className="btn btn-primary btn-big" type="submit" disabled={!ready}>
        {submitLabel}
      </button>
    </form>
  );
}
