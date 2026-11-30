import type { Profile } from '../state/store';
import { TEAM_COLORS } from '../state/theme';

/** Profilin baş harfi (yoksa pozisyon numarası) takım renginde bir yuvarlakta. */
export function Avatar({ profile, size = 36 }: { profile: Pick<Profile, 'name' | 'position' | 'teamColor'>; size?: number }) {
  const letter = profile.name.trim().charAt(0).toLocaleUpperCase('tr') || (profile.position ? String(profile.position) : '?');
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.45, background: TEAM_COLORS[profile.teamColor].main }} aria-hidden="true">
      {letter}
    </span>
  );
}
