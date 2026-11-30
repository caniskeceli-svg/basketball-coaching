import { useEffect, useState } from 'react';
import { POSITIONS, type Position } from '../plays/schema';

/**
 * "Her pozisyon" modu (profilde position = null): küçük yaşta pozisyonlar oturmadığı için
 * uygulama her yeni oyunda çocuğu sırayla başka bir pozisyona koyar. Sıra cihazda tutulur
 * (eşitlenmez, önemli bir veri değil).
 */
const KEY = 'basket-taktik.rotation';

export function nextRotation(): Position {
  let n = 0;
  try {
    n = Number(localStorage.getItem(KEY)) || 0;
    localStorage.setItem(KEY, String(n + 1));
  } catch {
    n = Math.floor(Math.random() * 5);
  }
  return POSITIONS[n % POSITIONS.length]!;
}

/**
 * Bu ekranda çocuğun hangi pozisyonda olduğu. Profilde sabit pozisyon varsa o; yoksa sıradaki.
 * contextKey (ör. oyun id'si) değişince yeniden belirlenir. Ekrandaki seçiciyle değiştirilebilir.
 */
export function useEffectivePosition(profilePos: Position | null, contextKey: string): [Position, (p: Position) => void] {
  const [pos, setPos] = useState<Position>(() => profilePos ?? nextRotation());
  const [key, setKey] = useState(contextKey + ':' + profilePos);
  useEffect(() => {
    const k = contextKey + ':' + profilePos;
    if (k !== key) {
      setKey(k);
      setPos(profilePos ?? nextRotation());
    }
  }, [contextKey, profilePos, key]);
  return [pos, setPos];
}
