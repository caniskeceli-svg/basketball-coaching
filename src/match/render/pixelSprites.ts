/**
 * Retro piksel karakterler: kodla çizilir, dış görsel dosyası yok (özgün çizim).
 * Her karakter küçük bir tuvale parça parça çizilir, sonra 1 piksellik koyu dış çizgi
 * eklenir (piksel oyunlardaki "outline"). Sonuç anahtara göre önbelleğe alınır.
 */
export type Dir = 'up' | 'down' | 'left' | 'right';
export type Pose = 'idle' | 'run' | 'dribble' | 'pass' | 'shoot' | 'jump' | 'defend' | 'steal' | 'screen';
export type Look = { jersey: string; shade: string; trim: string; shorts: string; skin: string; hair: string; hairStyle: 0 | 1 | 2 | 3; number: number };

export const SPRITE_W = 16;
export const SPRITE_H = 28;
/** Ayak tabanının sprite içindeki y'si (sprite bu noktadan zemine oturur). */
export const FOOT_Y = 26;

const DIGITS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
};

export function drawDigits(ctx: CanvasRenderingContext2D, txt: string, x: number, y: number, color: string, scale = 1) {
  ctx.fillStyle = color;
  let cx = Math.round(x);
  for (const ch of txt) {
    const g = DIGITS[ch];
    if (ch === ':') {
      ctx.fillRect(cx, y + scale, scale, scale);
      ctx.fillRect(cx, y + 3 * scale, scale, scale);
      cx += 2 * scale;
      continue;
    }
    if (!g) {
      cx += 2 * scale;
      continue;
    }
    g.forEach((row, ry) => [...row].forEach((b, rx) => b === '1' && ctx.fillRect(cx + rx * scale, y + ry * scale, scale, scale)));
    cx += 4 * scale;
  }
}

const cache = new Map<string, HTMLCanvasElement>();

/** Bir karakter karesi: yön, poz, animasyon karesi (0–5). */
export function characterSprite(look: Look, dir: Dir, pose: Pose, frame: number): HTMLCanvasElement {
  const key = `${look.jersey}${look.trim}${look.skin}${look.hair}${look.hairStyle}${look.number}|${dir}|${pose}|${frame}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = SPRITE_W;
  c.height = SPRITE_H;
  const g = c.getContext('2d')!;
  paint(g, look, dir, pose, frame);
  outline(g);
  cache.set(key, c);
  if (cache.size > 800) cache.delete(cache.keys().next().value!);
  return c;
}

function r(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function paint(g: CanvasRenderingContext2D, L: Look, dir: Dir, pose: Pose, frame: number) {
  const side = dir === 'left' || dir === 'right';
  const flip = dir === 'left';
  // Koşu döngüsü (6 kare): bacak ve kol salınımı.
  const run = pose === 'run' || pose === 'dribble';
  const cyc = [0, 1, 2, 0, -1, -2][frame % 6]!;
  const legA = run ? cyc : 0;
  const crouch = pose === 'defend' || pose === 'screen' ? 1 : 0;
  const air = pose === 'jump' || pose === 'shoot' ? -2 : 0;
  const by = 3 + crouch + air; // baş üstü
  // Sola bakarken sprite aynalanır.
  const R = (x: number, y: number, w: number, h: number, col: string) => r(g, flip ? SPRITE_W - x - w : x, Math.round(y), w, Math.max(1, Math.round(h)), col);

  // --- Bacaklar ve ayakkabılar
  const legY = by + 15;
  const legH = 6 - crouch;
  const spread = pose === 'defend' || pose === 'screen' ? 2 : 0;
  if (side) {
    R(6 + legA, legY, 2, legH, L.skin);
    R(8 - legA, legY, 2, legH, L.skin);
    R(6 + legA, legY + legH, 3, 2, '#f8fafc');
    R(8 - legA, legY + legH, 3, 2, '#e2e8f0');
  } else {
    R(5 - spread, legY + Math.max(0, legA), 2, legH - Math.abs(legA) * 0.5, L.skin);
    R(9 + spread, legY + Math.max(0, -legA), 2, legH - Math.abs(legA) * 0.5, L.skin);
    R(4 - spread, legY + legH, 3, 2, '#f8fafc');
    R(9 + spread, legY + legH, 3, 2, '#f8fafc');
  }
  // --- Şort
  R(4, by + 12, 8, 4, L.shorts);
  R(4, by + 12, 8, 1, L.trim);
  // --- Forma (gövde)
  R(4, by + 6, 8, 7, L.jersey);
  R(10, by + 7, 2, 6, L.shade); // gölge tarafı
  R(4, by + 6, 8, 1, L.trim); // yaka/omuz şeridi
  if (dir === 'down') R(7, by + 6, 2, 1, L.skin); // V yaka
  // Numara: önde ve arkada
  if (!side) {
    const n = String(L.number);
    const w = n.length * 4 - 1;
    drawDigitsTo(g, n, 8 - Math.ceil(w / 2), by + 7, L.trim);
  } else R(6, by + 8, 3, 3, L.trim);

  // --- Kollar (poza göre)
  const arm = (x: number, y: number, w: number, h: number) => R(x, y, w, h, L.skin);
  switch (pose) {
    case 'shoot':
    case 'jump':
      arm(3, by - 1, 2, 7);
      arm(11, by - 1, 2, 7);
      break;
    case 'pass':
      if (side) arm(10, by + 7, 5, 2);
      else {
        arm(2, by + 6, 2, 3);
        arm(12, by + 6, 2, 3);
      }
      break;
    case 'steal':
      if (side) arm(10, by + 9, 6, 2);
      else arm(12, by + 9, 2, 6);
      arm(2, by + 7, 2, 4);
      break;
    case 'defend':
      arm(1, by + 7, 3, 2);
      arm(12, by + 7, 3, 2);
      arm(1, by + 5, 2, 2);
      arm(13, by + 5, 2, 2);
      break;
    case 'screen':
      arm(4, by + 8, 8, 2); // kollar göğüste
      break;
    case 'dribble':
      if (side) {
        arm(10, by + 8, 2, 5 + (frame % 2));
        arm(5, by + 7, 2, 4);
      } else {
        arm(2, by + 7, 2, 5);
        arm(12, by + 7, 2, 5 + (frame % 2));
      }
      break;
    default: {
      const sw = run ? cyc : 0;
      if (side) arm(7 + Math.round(sw / 2), by + 7, 2, 5);
      else {
        arm(2, by + 7 + Math.max(0, sw), 2, 5);
        arm(12, by + 7 + Math.max(0, -sw), 2, 5);
      }
    }
  }

  // --- Baş
  R(5, by, 6, 6, L.skin);
  R(5, by + 5, 6, 1, shadeOf(L.skin));
  // Saç
  const hs = L.hairStyle;
  if (hs === 0) R(5, by - 1, 6, 2, L.hair);
  if (hs === 1) {
    R(4, by - 2, 8, 3, L.hair);
    R(4, by, 1, 3, L.hair);
    R(11, by, 1, 3, L.hair);
  }
  if (hs === 2) {
    R(5, by - 1, 6, 2, L.hair);
    R(5, by + 1, 6, 1, L.trim); // saç bandı
  }
  if (hs === 3) R(6, by - 1, 4, 1, L.hair);
  // Yüz: yöne göre
  if (dir === 'down') {
    R(6, by + 2, 1, 1, '#111');
    R(9, by + 2, 1, 1, '#111');
    R(7, by + 4, 2, 1, shadeOf(L.skin));
  } else if (side) {
    R(9, by + 2, 1, 1, '#111');
    R(11, by + 3, 1, 1, L.skin); // burun
  } else {
    R(5, by, 6, 3, L.hair); // ense: arkadan saç görünür
  }
}

function drawDigitsTo(g: CanvasRenderingContext2D, txt: string, x: number, y: number, col: string) {
  g.fillStyle = col;
  let cx = x;
  for (const ch of txt) {
    const d = DIGITS[ch];
    if (!d) continue;
    d.forEach((row, ry) => [...row].forEach((b, rx) => b === '1' && g.fillRect(cx + rx, y + ry, 1, 1)));
    cx += 4;
  }
}

function shadeOf(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.78);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** 1 piksellik koyu dış çizgi: şeffaf olup dolu komşusu olan her piksel. */
function outline(g: CanvasRenderingContext2D) {
  const img = g.getImageData(0, 0, SPRITE_W, SPRITE_H);
  const d = img.data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < SPRITE_W && y < SPRITE_H && d[(y * SPRITE_W + x) * 4 + 3]! > 0;
  const mark: number[] = [];
  for (let y = 0; y < SPRITE_H; y++)
    for (let x = 0; x < SPRITE_W; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) mark.push(y * SPRITE_W + x);
    }
  for (const i of mark) {
    d[i * 4] = 14;
    d[i * 4 + 1] = 12;
    d[i * 4 + 2] = 24;
    d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

/** Yön: bakış vektöründen 4 yön (kamera güneyde; "up" potaya bakar, sırtı kameraya). */
export function dirOf(fx: number, fy: number): Dir {
  if (Math.abs(fy) > Math.abs(fx) * 0.9) return fy < 0 ? 'up' : 'down';
  return fx < 0 ? 'left' : 'right';
}
