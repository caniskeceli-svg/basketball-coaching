import { useEffect, useRef } from 'react';
import { BASKET, RIM_HEIGHT, holderOf, type MatchState, type Player } from '../engine';
import { courtLines, densify, makeProjection, project } from './project';
import { FOOT_Y, SPRITE_W, characterSprite, dirOf, drawDigits, type Look, type Pose } from './pixelSprites';
import type { RendererProps } from './types';

/**
 * Renderer B — Retro piksel (öncelikli oyun görünümü). 224×240 tuval büyütülerek çizilir
 * (image-rendering: pixelated). Bütün görseller kodla üretilir (özgün çizim).
 * Hoop Land / klasik arcade basketbol oyunlarının hissi hedeflenir; görsel kopyalanmaz.
 */
const W = 224;
const H = 240;
const TOP = 74;
const P = makeProjection(W, H, { top: TOP, bottom: 236, nearScale: 16.5, farScale: 12.2, depthMax: 10.6 });

const SKINS = ['#8d5a3b', '#c68642', '#f1c27d', '#6b4430', '#e0ac69', '#a5683f'];
const HAIRS = ['#1f1300', '#3b2414', '#0f0f0f', '#6b3e1f'];

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Tribün: dört sıra seyirci; sayı olunca kollar havada zıplar, flaşlar patlar. */
function crowd(ctx: CanvasRenderingContext2D, t: number, cheer: number, homeColor: string) {
  const g = ctx.createLinearGradient(0, 0, 0, TOP);
  g.addColorStop(0, '#120a26');
  g.addColorStop(1, '#2a1650');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, TOP);
  const shirts = [homeColor, '#2563eb', '#facc15', '#f8fafc', homeColor, '#16a34a', '#a855f7', '#f97316', homeColor];
  for (let row = 0; row < 4; row++) {
    const y0 = 20 + row * 11;
    px(ctx, 0, y0 + 9, W, 3, shade('#2a1650', 0.7 + row * 0.08)); // basamak
    for (let i = 0; i < 25; i++) {
      const seed = (i * 7 + row * 13) % 23;
      const x = i * 9 + (row % 2) * 4 - 2;
      const hop = cheer > 0 ? Math.round(Math.abs(Math.sin(t * 13 + seed)) * 3 * cheer) : Math.round(Math.sin(t * 2.2 + seed) * 0.7);
      const y = y0 - hop;
      const skin = SKINS[seed % SKINS.length]!;
      px(ctx, x, y + 5, 7, 5, shirts[seed % shirts.length]!);
      px(ctx, x + 1, y, 5, 5, skin);
      px(ctx, x + 1, y, 5, 1, HAIRS[seed % HAIRS.length]!);
      if (cheer > 0.15 && seed % 2 === 0) {
        px(ctx, x - 1, y - 2, 1, 5, skin);
        px(ctx, x + 7, y - 2, 1, 5, skin);
      }
      // Flaş patlaması
      if (cheer > 0.3 && (seed + Math.floor(t * 9)) % 17 === 0) {
        px(ctx, x + 2, y - 3, 3, 3, '#ffffff');
        px(ctx, x + 1, y - 2, 5, 1, '#fef9c3');
      }
    }
  }
  // Reklam / LED bandı (kayan)
  px(ctx, 0, TOP - 8, W, 8, '#05070d');
  for (let i = -1; i < 14; i++) {
    const x = i * 18 + ((t * 24) % 18);
    px(ctx, x, TOP - 6, 10, 4, i % 3 === 0 ? homeColor : i % 3 === 1 ? '#38bdf8' : '#facc15');
  }
}

/** Jumbotron skor tabelası: ev sahibi, saat, hücum süresi, rakip. */
function scoreboard(ctx: CanvasRenderingContext2D, s: MatchState, homeColor: string) {
  const x = W / 2 - 46;
  px(ctx, x - 1, 1, 94, 18, '#000000');
  px(ctx, x, 2, 92, 16, '#0b1220');
  px(ctx, x, 2, 92, 1, '#334155');
  // Ev sahibi
  px(ctx, x + 2, 4, 22, 12, shade(homeColor, 0.55));
  drawDigits(ctx, String(s.score.home).padStart(2, '0'), x + 5, 5, '#ffffff', 2);
  // Saat
  const sec = Math.max(0, Math.ceil(s.gameClock));
  const clock = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  drawDigits(ctx, clock, x + 30, 5, '#fbbf24', 1);
  const sc = Math.max(0, Math.ceil(s.shotClock));
  drawDigits(ctx, String(sc).padStart(2, '0'), x + 38, 12, sc <= 5 ? '#f87171' : '#94a3b8', 1);
  // Rakip
  px(ctx, x + 68, 4, 22, 12, '#1e293b');
  drawDigits(ctx, String(s.score.away).padStart(2, '0'), x + 71, 5, '#facc15', 2);
  // Top kimde: küçük ok
  if (s.possession === 'home') px(ctx, x + 25, 9, 2, 2, '#ffffff');
  else px(ctx, x + 65, 9, 2, 2, '#ffffff');
}

function floor(ctx: CanvasRenderingContext2D, homeColor: string) {
  // Saha dışı (apron)
  for (let y = -0.9; y <= 14.6; y += 0.2) {
    const a = project(P, -1.4, y);
    const b = project(P, 16.4, y);
    const c = project(P, 16.4, y + 0.2);
    ctx.fillStyle = Math.floor(y * 5) % 2 ? '#7c3f1d' : '#86451f';
    ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.round(b.x - a.x), Math.max(1, Math.round(c.y - a.y) + 1));
  }
  // Parke: tahtalar ve kaydırılmış ek yerleri
  const plank = 0.32;
  for (let y = -0.1; y <= 14; y += plank) {
    const row = Math.round(y / plank);
    for (let x0 = 0; x0 < 15; x0 += 2.4) {
      const off = (row % 3) * 0.8;
      const xa = Math.max(0, x0 - off);
      const xb = Math.min(15, x0 + 2.4 - off);
      if (xb <= xa) continue;
      const a = project(P, xa, y);
      const b = project(P, xb, y);
      const c = project(P, xb, y + plank);
      const tone = (row * 7 + Math.round(x0 * 3)) % 4;
      ctx.fillStyle = ['#d8a05e', '#cf9655', '#dca865', '#c98d4d'][tone]!;
      ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(b.x - a.x)), Math.max(1, Math.round(c.y - a.y) + 1));
      ctx.fillStyle = 'rgba(90,50,20,0.35)';
      ctx.fillRect(Math.round(a.x), Math.round(a.y), 1, Math.max(1, Math.round(c.y - a.y) + 1));
    }
  }
  // Parlama bandı (ışık yansıması)
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let y = 2; y < 12; y += 0.2) {
    const a = project(P, 4 + y * 0.2, y);
    ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.round(3 * a.s), 1);
  }
  // Boyalı alan (takım rengi)
  for (let y = 0; y <= 5.8; y += 0.1) {
    const a = project(P, 5.05, y);
    const b = project(P, 9.95, y);
    const c = project(P, 9.95, y + 0.1);
    ctx.fillStyle = shade(homeColor, 0.8);
    ctx.globalAlpha = 0.78;
    ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.round(b.x - a.x), Math.max(1, Math.round(c.y - a.y) + 1));
    ctx.globalAlpha = 1;
  }
  // Orta yuvarlak: top simgesi
  const cc = project(P, 7.5, 14);
  ctx.fillStyle = shade(homeColor, 0.85);
  for (let a = Math.PI; a <= 2 * Math.PI; a += 0.05) ctx.fillRect(Math.round(cc.x + Math.cos(a) * 1.8 * cc.s), Math.round(cc.y + Math.sin(a) * 1.8 * cc.s * 0.42), 2, 2);
  // Çizgiler: 2 piksel kalınlık yakında, 1 uzakta
  for (const line of courtLines())
    for (const q of densify(line, 0.06)) {
      const p = project(P, q.x, q.y);
      ctx.fillStyle = '#fff8e7';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s > 14.5 ? 2 : 1, 1);
    }
}

function hoop(ctx: CanvasRenderingContext2D, t: number, swish: number, rimShake: number) {
  const base = project(P, BASKET.x, -0.9);
  const rim = project(P, BASKET.x, BASKET.y, RIM_HEIGHT);
  const s = rim.s;
  const shake = rimShake > 0 ? Math.round(Math.sin(t * 60) * 1.5 * rimShake) : 0;
  // Direk ve koruma minderi
  px(ctx, base.x - 3, rim.y - 10, 6, base.y - rim.y + 10, '#475569');
  px(ctx, base.x - 4, base.y - 14, 8, 14, '#1d4ed8');
  px(ctx, base.x - 4, base.y - 14, 8, 1, '#60a5fa');
  // Pano
  const bw = Math.round(1.8 * s);
  const bh = Math.round(1.05 * s);
  const bx = Math.round(rim.x - bw / 2);
  const byy = Math.round(rim.y - bh - 3);
  px(ctx, bx - 1, byy - 1, bw + 2, bh + 2, '#0f172a');
  px(ctx, bx, byy, bw, bh, '#e2e8f0');
  px(ctx, bx, byy, bw, 2, '#f8fafc');
  px(ctx, bx + 1, byy + bh - 3, bw - 2, 1, '#cbd5e1');
  // Kare
  const sw = Math.round(0.6 * s);
  const sh = Math.round(0.45 * s);
  ctx.fillStyle = '#dc2626';
  const sx = Math.round(rim.x - sw / 2);
  const sy = Math.round(rim.y - sh - 3);
  ctx.fillRect(sx, sy, sw, 1);
  ctx.fillRect(sx, sy, 1, sh);
  ctx.fillRect(sx + sw - 1, sy, 1, sh);
  // Çember arkası
  const rw = Math.round(0.52 * s);
  px(ctx, rim.x - rw / 2 + shake, rim.y - 2, rw, 1, '#c2410c');
  // File: çapraz örgü, sayıda dalgalanır
  for (let i = 0; i <= 4; i++) {
    const wave = swish > 0 ? Math.round(Math.sin(t * 28 + i) * swish * 2) : 0;
    const x0 = rim.x - rw / 2 + (i * rw) / 4 + shake;
    for (let k = 0; k < 7; k++) {
      const xx = x0 + ((rim.x + shake - x0) * k) / 14 + (k % 2 ? 1 : 0) + wave * (k / 7);
      px(ctx, xx, rim.y + k, 1, 1, k % 2 ? '#e2e8f0' : '#ffffff');
    }
  }
  // Çember önü
  px(ctx, rim.x - rw / 2 - 1 + shake, rim.y, rw + 2, 2, '#f97316');
  px(ctx, rim.x - rw / 2 - 1 + shake, rim.y + 1, rw + 2, 1, '#9a3412');
}

/** Oyuncunun pozu: motor durumundan. */
function poseOf(s: MatchState, p: Player): Pose {
  const since = s.time - p.action.at;
  if (p.action.kind === 'shoot' && since < 0.55) return 'shoot';
  if (p.action.kind === 'rebound' && since < 0.4) return 'jump';
  if (p.action.kind === 'pass' && since < 0.28) return 'pass';
  if (p.action.kind === 'steal' && since < 0.3) return 'steal';
  if (p.screen?.state === 'set') return 'screen';
  const h = holderOf(s);
  const speed = Math.hypot(p.vel.x, p.vel.y);
  if (h === p) return 'dribble';
  // Şut havadayken potaya yakın olanlar ribaund için zıplar.
  if (s.ball.kind === 'shot' && !s.ball.ft && s.time > s.ball.t0 + s.ball.dur * 0.8 && Math.hypot(p.pos.x - BASKET.x, p.pos.y - BASKET.y) < 3.2) return 'jump';
  if (p.team !== s.possession && s.phase === 'live' && speed < 2.4) return 'defend';
  return speed > 0.4 ? 'run' : 'idle';
}

function lookOf(p: Player, idx: number, homeColor: string): Look {
  const home = p.team === 'home';
  const jersey = home ? homeColor : '#1e293b';
  return {
    jersey,
    shade: shade(jersey, 0.72),
    trim: home ? '#ffffff' : '#facc15',
    shorts: home ? shade(homeColor, 0.85) : '#0f172a',
    skin: SKINS[(idx * 5 + p.number) % SKINS.length]!,
    hair: HAIRS[(idx + p.number) % HAIRS.length]!,
    hairStyle: ((p.number + idx) % 4) as Look['hairStyle'],
    number: p.number,
  };
}

function ball(ctx: CanvasRenderingContext2D, s: MatchState, trail: { x: number; y: number }[]) {
  const g = project(P, s.ballPos.x, s.ballPos.y);
  const b = project(P, s.ballPos.x, s.ballPos.y, s.ballZ);
  // Gölge: yükseldikçe küçülür ve soluklaşır
  const sh = Math.max(2, 5 - s.ballZ);
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0.12, 0.35 - s.ballZ * 0.06)})`;
  ctx.fillRect(Math.round(g.x - sh / 2), Math.round(g.y), Math.round(sh), 2);
  // Şut izi
  trail.forEach((q, i) => {
    ctx.fillStyle = `rgba(253,186,116,${0.15 + i * 0.08})`;
    ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 3, 3);
  });
  const x = Math.round(b.x) - 3;
  const y = Math.round(b.y) - 6;
  px(ctx, x, y - 1, 7, 9, '#fff7ed');
  px(ctx, x - 1, y, 9, 7, '#fff7ed');
  px(ctx, x + 1, y, 5, 7, '#0e0c18');
  px(ctx, x, y + 1, 7, 5, '#0e0c18');
  px(ctx, x + 1, y + 1, 5, 5, '#f97316');
  px(ctx, x + 2, y + 1, 2, 1, '#fdba74');
  px(ctx, x + 1, y + 2, 1, 1, '#fdba74');
  px(ctx, x + 3, y + 1, 1, 5, '#7c2d12');
  px(ctx, x + 1, y + 3, 5, 1, '#7c2d12');
}

type Fx = { x: number; y: number; vx: number; vy: number; life: number; col: string };

export function PixelRenderer({ state, tick, homeColor }: RendererProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const trail = useRef<{ x: number; y: number }[]>([]);
  const fx = useRef<Fx[]>([]);
  const seenEvents = useRef(0);
  const lastTime = useRef(0);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const s = state;
    const dt = Math.max(0, Math.min(0.1, s.time - lastTime.current));
    lastTime.current = s.time;
    // Yeni olaylar → parçacık efektleri
    if (seenEvents.current > s.events.length) seenEvents.current = 0;
    for (let i = seenEvents.current; i < s.events.length; i++) {
      const e = s.events[i]!;
      if (e.kind === 'score') {
        const rim = project(P, BASKET.x, BASKET.y, RIM_HEIGHT);
        const col = e.team === 'home' ? homeColor : '#facc15';
        for (let k = 0; k < 26; k++) {
          const a = (k / 26) * Math.PI * 2;
          fx.current.push({ x: rim.x, y: rim.y, vx: Math.cos(a) * (20 + (k % 5) * 8), vy: Math.sin(a) * (18 + (k % 3) * 8) - 20, life: 0.9, col: k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? col : '#fde047' });
        }
      }
    }
    seenEvents.current = s.events.length;
    const lastScore = [...s.events].reverse().find((e) => e.kind === 'score');
    const sinceScore = lastScore ? s.time - lastScore.at : 99;
    const cheer = sinceScore < 2 ? 1 - sinceScore / 2 : 0;
    const lastRim = [...s.events].reverse().find((e) => e.kind === 'rim');
    const rimShake = lastRim && s.time - lastRim.at < 0.4 ? 1 - (s.time - lastRim.at) / 0.4 : 0;

    // Sayıda küçük ekran sarsıntısı
    const shake = sinceScore < 0.25 ? Math.round(Math.sin(s.time * 80) * 1.5) : 0;
    ctx.save();
    ctx.translate(shake, 0);
    crowd(ctx, s.time, cheer, homeColor);
    floor(ctx, homeColor);
    hoop(ctx, s.time, sinceScore < 1.2 ? 1 - sinceScore / 1.2 : 0, rimShake);

    const me = s.players.find((p) => p.human && p.team === 'home');
    // Sanal koç: önerilen yer (yanıp sönen halka) ve koşu yönü (noktalı ok)
    if (s.ghost && me) {
      const gp = project(P, s.ghost.x, s.ghost.y);
      const on = Math.floor(s.time * 4) % 2 === 0;
      ctx.fillStyle = on ? '#4ade80' : '#16a34a';
      for (let a = 0; a < 16; a++) ctx.fillRect(Math.round(gp.x + Math.cos((a / 16) * Math.PI * 2) * 7), Math.round(gp.y + Math.sin((a / 16) * Math.PI * 2) * 3), 1, 1);
      const mp = project(P, me.pos.x, me.pos.y);
      const len = Math.hypot(gp.x - mp.x, gp.y - mp.y);
      if (len > 14) {
        for (let k = 6; k < len - 8; k += 4) {
          const f = k / len;
          px(ctx, mp.x + (gp.x - mp.x) * f, mp.y + (gp.y - mp.y) * f, 1, 1, '#86efac');
        }
      }
    }
    // Savunmada kimi tuttuğun (başlangıç seviyesi)
    if (me && s.config.coach === 'beginner' && me.team !== s.possession && s.phase === 'live') {
      const man = s.players.find((p) => p.id === me.matchup)!;
      const a = project(P, me.pos.x, me.pos.y);
      const b = project(P, man.pos.x, man.pos.y);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      for (let k = 0; k < len; k += 3) px(ctx, a.x + ((b.x - a.x) * k) / len, a.y + ((b.y - a.y) * k) / len, 1, 1, '#facc15');
    }

    const holder = holderOf(s);
    const order = [...s.players].sort((a, b) => a.pos.y - b.pos.y);
    let ballDrawn = false;
    // Şut izi
    if (s.ball.kind === 'shot') {
      const b = project(P, s.ballPos.x, s.ballPos.y, s.ballZ);
      trail.current.push({ x: b.x, y: b.y - 3 });
      if (trail.current.length > 5) trail.current.shift();
    } else trail.current = [];
    for (const [i, p] of order.entries()) {
      if (!ballDrawn && s.ballPos.y < p.pos.y && holder !== p) {
        ball(ctx, s, trail.current);
        ballDrawn = true;
      }
      const f = project(P, p.pos.x, p.pos.y);
      const pose = poseOf(s, p);
      const speed = Math.hypot(p.vel.x, p.vel.y);
      const frame = pose === 'run' || pose === 'dribble' ? Math.floor(s.time * (6 + speed * 1.6) + i) % 6 : pose === 'defend' ? Math.floor(s.time * 4) % 2 : 0;
      const jump = pose === 'shoot' || pose === 'jump' ? Math.round(Math.sin(Math.min(1, (s.time - p.action.at) / 0.5) * Math.PI) * 6) : 0;
      // Gölge (zıplayınca küçülür)
      ctx.fillStyle = 'rgba(10,8,20,0.38)';
      const sw = 12 - Math.round(jump / 2);
      ctx.fillRect(Math.round(f.x - sw / 2), Math.round(f.y) - 1, sw, 3);
      // Seçim işareti: kontrol ettiğin oyuncunun ayağında halka + başının üstünde ok
      if (p.human && p.team === 'home') {
        ctx.beginPath();
        ctx.ellipse(Math.round(f.x), Math.round(f.y), 10, 4, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#171322';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = '#ffea70';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Pas seçeneği: açık arkadaşın ayağında yeşil, riskli olanda kırmızı ok
      const opt = s.passOptions.find((o) => o.to === p.id);
      if (opt) {
        const col = opt.open ? '#22c55e' : '#ef4444';
        px(ctx, f.x - 3, f.y - 32, 7, 1, col);
        px(ctx, f.x - 2, f.y - 31, 5, 1, col);
        px(ctx, f.x - 1, f.y - 30, 3, 1, col);
        px(ctx, f.x, f.y - 29, 1, 1, col);
      }
      const sprite = characterSprite(lookOf(p, i, homeColor), dirOf(p.facing.x, p.facing.y), pose, frame);
      ctx.drawImage(sprite, Math.round(f.x - SPRITE_W / 2), Math.round(f.y - FOOT_Y - jump));
      if (p.human && p.team === 'home') {
        const by = Math.round(f.y - FOOT_Y - jump - 9);
        px(ctx, f.x - 5, by - 1, 11, 4, '#171322');
        px(ctx, f.x - 3, by + 3, 7, 2, '#171322');
        px(ctx, f.x - 4, by, 9, 2, '#ffea70');
        px(ctx, f.x - 3, by + 2, 7, 1, '#ffea70');
        px(ctx, f.x - 1, by + 3, 3, 1, '#ffea70');
      }
      if (holder === p) {
        ball(ctx, s, trail.current);
        ballDrawn = true;
      }
    }
    if (!ballDrawn) ball(ctx, s, trail.current);

    // Parçacıklar
    fx.current = fx.current.filter((q) => q.life > 0);
    for (const q of fx.current) {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += 60 * dt;
      q.life -= dt;
      px(ctx, q.x, q.y, 2, 2, q.col);
    }
    // +2 / +3 yazısı
    if (lastScore && sinceScore < 1.1 && lastScore.kind === 'score') {
      const rim = project(P, BASKET.x, BASKET.y, RIM_HEIGHT);
      const y = Math.round(rim.y - 14 - sinceScore * 16);
      px(ctx, rim.x + 10, y + 2, 3, 1, '#ffffff');
      px(ctx, rim.x + 11, y + 1, 1, 3, '#ffffff');
      drawDigits(ctx, String(lastScore.points), rim.x + 15, y, '#fde047', 1);
    }
    scoreboard(ctx, s, homeColor);
    ctx.restore();
  }, [state, tick, homeColor]);
  return <canvas ref={ref} width={W} height={H} className="match-canvas pixel" aria-hidden="true" />;
}
