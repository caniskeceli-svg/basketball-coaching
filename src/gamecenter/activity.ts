/**
 * Oyunun etkinlik durumu: Platform'un aktif süre sayacı duraklatılmış oyunu saymaz.
 * 'none': oyun ekranı dışında (genel etkileşim ölçümü geçerli).
 */
export type GameActivity = 'none' | 'running' | 'paused';
let activity: GameActivity = 'none';
export const setGameActivity = (a: GameActivity) => { activity = a; };
export const gameActivity = () => activity;
