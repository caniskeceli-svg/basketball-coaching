export type ThemeId = 'kid' | 'coach';

export const TEAM_COLORS = {
  red: { main: '#e53935', opponent: '#1e40af' },
  blue: { main: '#1e88e5', opponent: '#c2410c' },
  green: { main: '#2e9d4f', opponent: '#7c3aed' },
  orange: { main: '#f57c00', opponent: '#1e3a8a' },
  purple: { main: '#8e44ad', opponent: '#0f766e' },
  navy: { main: '#1e3a8a', opponent: '#dc2626' },
  black: { main: '#262626', opponent: '#ea580c' },
} as const;
export type TeamColorId = keyof typeof TEAM_COLORS;
export const TEAM_COLOR_IDS = Object.keys(TEAM_COLORS) as TeamColorId[];

export type CourtPalette = {
  outside: string;
  floor: string;
  floorPattern: boolean;
  paint: string;
  threeArea: string;
  line: string;
  rim: string;
  offenseFill: string;
  offenseStroke: string;
  offenseText: string;
  defenseFill: string;
  defenseStroke: string;
  defenseText: string;
  arrow: string;
  passArrow: string;
  glyphs: 'kid' | 'coach';
  ball: string;
  highlight: string;
};

export function paletteFor(theme: ThemeId, team: TeamColorId): CourtPalette {
  const c = TEAM_COLORS[team];
  if (theme === 'coach') {
    return {
      outside: '#e8ecef',
      floor: '#fbfbf8',
      floorPattern: false,
      paint: '#fbfbf8',
      threeArea: '#fbfbf8',
      line: '#334155',
      rim: '#334155',
      offenseFill: '#ffffff',
      offenseStroke: '#0f172a',
      offenseText: '#0f172a',
      defenseFill: 'transparent',
      defenseStroke: '#b91c1c',
      defenseText: '#b91c1c',
      arrow: '#0f172a',
      passArrow: '#0f172a',
      glyphs: 'coach',
      ball: '#f97316',
      highlight: '#f59e0b',
    };
  }
  return {
    outside: '#7fb8d9',
    floor: '#e9b97a',
    floorPattern: true,
    paint: c.main + '55',
    threeArea: '#f0c890',
    line: '#ffffff',
    rim: '#ff5722',
    offenseFill: c.main,
    offenseStroke: '#ffffff',
    offenseText: '#ffffff',
    defenseFill: c.opponent,
    defenseStroke: '#ffffff',
    defenseText: '#ffffff',
    arrow: '#1f2937',
    passArrow: '#1f2937',
    glyphs: 'kid',
    ball: '#ff7a00',
    highlight: '#ffd60a',
  };
}
