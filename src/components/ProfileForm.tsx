import { useState } from 'react';
import { POSITIONS, type Position } from '../plays/schema';
import { TEAM_COLORS, TEAM_COLOR_IDS } from '../state/theme';
import type { ProfileInput as Profile } from '../state/AppState';
import { t, tDyn } from '../i18n';

/** Pozisyon seçimi: "Her pozisyon" (önerilen) ve 1–5. suggested: turda "sana uyabilir" çıkan pozisyon. */
export function PositionGrid({ value, onChange, suggested }: { value: Position | null | undefined; onChange: (p: Position | null) => void; suggested?: Position | null }) {
  return (
    <div className="pos-grid">
      <button type="button" className={`pos-btn pos-unknown${value === null ? ' selected' : ''}`} onClick={() => onChange(null)} aria-pressed={value === null}>
        <b>1–5</b>
        <span>{t('profile.dontKnow')}</span>
      </button>
      {POSITIONS.map((p) => (
        <button type="button" key={p} className={`pos-btn${value === p ? ' selected' : ''}`} onClick={() => onChange(p)} aria-pressed={value === p}>
          {suggested === p && <em className="pos-suggest">{t('tour.suggested')}</em>}
          <b>{p}</b>
          <span>{tDyn(`position.${p}`)}</span>
        </button>
      ))}
    </div>
  );
}

/** showPosition=false: ilk açılışın ilk adımı (pozisyon turdan sonra seçilir). */
export function ProfileForm({ initial, submitLabel, onSubmit, showPosition = true }: { initial: Profile | null; submitLabel: string; onSubmit: (p: Profile) => void; showPosition?: boolean }) {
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
      {showPosition && (
      <fieldset className="field">
        <legend>{t('profile.position')}</legend>
        <p className="hint">{t('profile.positionHint')}</p>
        <PositionGrid value={position} onChange={setPosition} />
      </fieldset>
      )}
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
