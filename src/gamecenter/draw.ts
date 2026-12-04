/** Game Center oyunlarının ortak Canvas çizim yardımcıları (özgün, kodla çizilen grafikler). */

export type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number };
export type Floater = { x: number; y: number; text: string; life: number; color: string; size?: number };

export function burst(list: Particle[], x: number, y: number, color: string, n: number, speed = 160, rnd = Math.random) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    const sp = speed * (0.4 + rnd() * 0.8);
    list.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.3, life: 0.4 + rnd() * 0.5, color, size: 2 + rnd() * 3 });
  }
}

export function stepFx(parts: Particle[], floats: Floater[], dt: number, gravity = 500) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]!;
    p.vy += gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.life <= 0) parts.splice(i, 1);
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]!;
    f.y -= 30 * dt; f.life -= dt;
    if (f.life <= 0) floats.splice(i, 1);
  }
}

export function drawFx(g: CanvasRenderingContext2D, parts: Particle[], floats: Floater[]) {
  for (const p of parts) {
    g.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    g.fillStyle = p.color;
    g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  g.globalAlpha = 1;
  g.textAlign = 'center';
  for (const f of floats) {
    g.globalAlpha = Math.max(0, Math.min(1, f.life * 1.5));
    g.font = `900 ${f.size ?? 18}px system-ui, sans-serif`;
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(0,0,0,0.6)';
    g.strokeText(f.text, f.x, f.y);
    g.fillStyle = f.color;
    g.fillText(f.text, f.x, f.y);
  }
  g.globalAlpha = 1;
}

export function ball(g: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = '#f97316';
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#7c2d12';
  g.lineWidth = Math.max(1, r * 0.14);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
  g.beginPath(); g.arc(-r * 1.25, 0, r * 0.85, -0.9, 0.9); g.stroke();
  g.beginPath(); g.arc(r * 1.25, 0, r * 0.85, Math.PI - 0.9, Math.PI + 0.9); g.stroke();
  g.restore();
}

/** Stilize oyuncu (yandan): baş, gövde, kollar; renk forma. */
export function sidePlayer(g: CanvasRenderingContext2D, x: number, footY: number, h: number, color: string, opts: { facing?: number; arm?: number; jump?: number; label?: string; skin?: string } = {}) {
  const f = opts.facing ?? 1;
  const y = footY - (opts.jump ?? 0);
  const head = h * 0.13;
  g.save();
  g.lineCap = 'round';
  // gölge
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.ellipse(x, footY + 2, h * 0.22, h * 0.05, 0, 0, Math.PI * 2); g.fill();
  // bacaklar
  g.strokeStyle = '#1f2937'; g.lineWidth = h * 0.09;
  g.beginPath(); g.moveTo(x - h * 0.07, y); g.lineTo(x - h * 0.05, y - h * 0.38); g.moveTo(x + h * 0.07, y); g.lineTo(x + h * 0.05, y - h * 0.38); g.stroke();
  // gövde (forma)
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x - h * 0.14, y - h * 0.72, h * 0.28, h * 0.38, h * 0.06);
  g.fill();
  if (opts.label) {
    g.fillStyle = '#fff'; g.font = `900 ${h * 0.16}px system-ui`; g.textAlign = 'center';
    g.fillText(opts.label, x, y - h * 0.47);
  }
  // kol
  const a = opts.arm ?? -0.3;
  g.strokeStyle = opts.skin ?? '#a16207'; g.lineWidth = h * 0.07;
  g.beginPath(); g.moveTo(x + f * h * 0.1, y - h * 0.66); g.lineTo(x + f * h * 0.1 + Math.cos(a) * f * h * 0.34, y - h * 0.66 + Math.sin(a) * h * 0.34); g.stroke();
  // baş
  g.fillStyle = opts.skin ?? '#a16207';
  g.beginPath(); g.arc(x, y - h * 0.72 - head, head, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** Yandan pota: direk, panya, çember. (rimX, rimY) çemberin ön ucu; dir: panyanın yönü. */
export function sideHoop(g: CanvasRenderingContext2D, rimX: number, rimY: number, rimW: number, dir: 1 | -1, scale = 1) {
  const back = rimX + dir * rimW;
  g.save();
  g.strokeStyle = '#6b7280'; g.lineWidth = 6 * scale;
  g.beginPath(); g.moveTo(back + dir * 20 * scale, rimY - 10 * scale); g.lineTo(back + dir * 20 * scale, rimY + 400); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.strokeStyle = '#334155'; g.lineWidth = 3 * scale;
  g.fillRect(back + dir * 4 * scale - (dir < 0 ? 8 * scale : 0), rimY - 70 * scale, 8 * scale, 90 * scale);
  g.strokeRect(back + dir * 4 * scale - (dir < 0 ? 8 * scale : 0), rimY - 70 * scale, 8 * scale, 90 * scale);
  g.strokeStyle = '#ea580c'; g.lineWidth = 4 * scale;
  g.beginPath(); g.moveTo(rimX, rimY); g.lineTo(back, rimY); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5 * scale;
  for (let i = 0; i <= 4; i++) {
    const x0 = rimX + ((back - rimX) * i) / 4;
    g.beginPath(); g.moveTo(x0, rimY); g.lineTo(rimX + (back - rimX) / 2 + (x0 - rimX - (back - rimX) / 2) * 0.5, rimY + 26 * scale); g.stroke();
  }
  g.restore();
}

/** Üstten yarım saha (metre → piksel ölçeği `k`). Pota üstte. */
export function topCourt(g: CanvasRenderingContext2D, k: number, colors = { floor: '#e8b77a', line: '#ffffff', paint: '#c2410c' }) {
  const W = 15 * k, H = 14 * k;
  g.fillStyle = colors.floor; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,70,20,0.18)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += k * 0.6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.fillStyle = colors.paint; g.globalAlpha = 0.55;
  g.fillRect(5.05 * k, 0, 4.9 * k, 5.8 * k);
  g.globalAlpha = 1;
  g.strokeStyle = colors.line; g.lineWidth = Math.max(2, k * 0.06);
  g.strokeRect(5.05 * k, 0, 4.9 * k, 5.8 * k);
  g.beginPath(); g.arc(7.5 * k, 5.8 * k, 1.8 * k, 0, Math.PI); g.stroke();
  // üç sayı çizgisi
  g.beginPath();
  g.moveTo(0.9 * k, 0); g.lineTo(0.9 * k, 2.99 * k);
  g.arc(7.5 * k, 1.575 * k, 6.75 * k, Math.PI - Math.acos((7.5 - 0.9) / 6.75), Math.acos((7.5 - 0.9) / 6.75), true);
  g.lineTo(14.1 * k, 0);
  g.stroke();
  g.strokeRect(0, 0, W, H);
  // pota
  g.strokeStyle = '#ea580c'; g.lineWidth = Math.max(2, k * 0.07);
  g.beginPath(); g.arc(7.5 * k, 1.575 * k, 0.23 * k, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#334155'; g.lineWidth = Math.max(3, k * 0.1);
  g.beginPath(); g.moveTo(6.6 * k, 1.2 * k); g.lineTo(8.4 * k, 1.2 * k); g.stroke();
}

/** Üstten oyuncu jetonu. */
export function token(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, text = '', ring?: string) {
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.arc(x + r * 0.15, y + r * 0.2, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = fill;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.lineWidth = Math.max(2, r * 0.18);
  g.strokeStyle = ring ?? 'rgba(255,255,255,0.9)';
  g.stroke();
  if (text) {
    g.fillStyle = '#fff'; g.font = `900 ${r * 1.05}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y + 1);
    g.textBaseline = 'alphabetic';
  }
}

export function label(g: CanvasRenderingContext2D, text: string, x: number, y: number, size = 16, color = '#fff', align: CanvasTextAlign = 'center') {
  g.font = `800 ${size}px system-ui, sans-serif`;
  g.textAlign = align;
  g.lineWidth = Math.max(2, size / 5);
  g.strokeStyle = 'rgba(0,0,0,0.55)';
  g.strokeText(text, x, y);
  g.fillStyle = color;
  g.fillText(text, x, y);
}

/** Basılı tut–bırak ölçeri (yatay). value 0..1, zone [a,b]. */
export function meter(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, value: number, zone: [number, number] | null) {
  g.fillStyle = 'rgba(15,23,42,0.75)';
  g.beginPath(); g.roundRect(x - 3, y - 3, w + 6, h + 6, 6); g.fill();
  if (zone) { g.fillStyle = '#22c55e'; g.fillRect(x + zone[0] * w, y, (zone[1] - zone[0]) * w, h); }
  g.fillStyle = '#facc15';
  g.fillRect(x + value * w - 3, y - 4, 6, h + 8);
}

/** Basit tohumlu rastgele (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
export function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
