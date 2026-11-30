/** Basit çizgi ikonlar (metin içermez). */
const PATHS = {
  play: 'M8 5 L19 12 L8 19 Z',
  pause: 'M7 5 H10 V19 H7 Z M14 5 H17 V19 H14 Z',
  next: 'M6 5 L15 12 L6 19 Z M16 5 H19 V19 H16 Z',
  prev: 'M18 5 L9 12 L18 19 Z M5 5 H8 V19 H5 Z',
  watch: 'M3 6 H21 V18 H3 Z M10 9 L15 12 L10 15 Z',
  ball: 'M12 3 A9 9 0 1 0 12.01 3 M3 12 H21 M12 3 V21 M6 5.5 Q10 12 6 18.5 M18 5.5 Q14 12 18 18.5',
  quiz: 'M12 3 A9 9 0 1 0 12.01 3 M9.5 9.5 Q9.5 7 12 7 Q14.5 7 14.5 9.3 Q14.5 11 12 12 V13.5 M12 16.5 V17',
  draw: 'M4 20 L5 15 L15 5 L19 9 L9 19 Z M13 7 L17 11',
  book: 'M4 5 Q8 3 12 5 Q16 3 20 5 V19 Q16 17 12 19 Q8 17 4 19 Z M12 5 V19',
  gear: 'M12 8.5 A3.5 3.5 0 1 0 12.01 8.5 M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M4.9 19.1 L7 17 M17 7 L19.1 4.9',
  legend: 'M4 6 H8 M11 6 H20 M4 12 H8 M11 12 H20 M4 18 H8 M11 18 H20',
  back: 'M15 5 L8 12 L15 19',
  share: 'M18 8 A2.5 2.5 0 1 0 18.01 8 M6 12 A2.5 2.5 0 1 0 6.01 12 M18 16 A2.5 2.5 0 1 0 18.01 16 M8.2 11 L15.8 7 M8.2 13 L15.8 17',
  undo: 'M9 7 L4 12 L9 17 M4 12 H14 A5 5 0 0 1 14 22',
  redo: 'M15 7 L20 12 L15 17 M20 12 H10 A5 5 0 0 0 10 22',
  plus: 'M12 5 V19 M5 12 H19',
  trash: 'M5 7 H19 M10 7 V4 H14 V7 M7 7 L8 20 H16 L17 7',
  left: 'M14 6 L8 12 L14 18',
  right: 'M10 6 L16 12 L10 18',
  close: 'M6 6 L18 18 M18 6 L6 18',
  check: 'M5 12 L10 17 L19 7',
  copy: 'M8 8 H19 V19 H8 Z M5 16 V5 H16',
  learn: 'M2 9 L12 4 L22 9 L12 14 Z M6 11 V16 Q12 20 18 16 V11 M22 9 V15',
  home: 'M3 11 L12 3 L21 11 M5 9.5 V21 H10 V15 H14 V21 H19 V9.5',
  star: 'M12 3 L14.6 8.6 L20.7 9.3 L16.2 13.4 L17.4 19.5 L12 16.5 L6.6 19.5 L7.8 13.4 L3.3 9.3 L9.4 8.6 Z',
  game: 'M6 8 H18 A4 4 0 0 1 18 16 H6 A4 4 0 0 1 6 8 M8 10 V14 M6 12 H10 M15 11 V11.1 M17 13 V13.1',
  replay: 'M4 12 A8 8 0 1 0 7 5.7 M4 4 V9 H9',
} as const;
export type IconName = keyof typeof PATHS;

const FILLED: IconName[] = ['play', 'pause', 'next', 'prev'];

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const filled = FILLED.includes(name);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={PATHS[name]}
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
