import { useEffect, useRef } from 'react';
import { BASKET, RIM_HEIGHT, holderOf, type MatchState, type Player } from '../engine';
import { courtLines, densify, makeProjection, project } from './project';
import type { RendererProps } from './types';

/**
 * Renderer B — Retro piksel. Düşük çözünürlüklü tuval (240×270) büyütülerek çizilir
 * (image-rendering: pixelated). Bütün görseller kodla üretilir; dış dosya yok.
 * Karakter çizimi lonski67/hoops'taki "16×24 kodla üretilen sprite" yaklaşımından esinlenir;
 * şekiller ve renkler bu projeye özgüdür. GEÇİCİ SANAT: nihai piksel sanatı değildir.
 */
const W = 200;
const H = 225;
const P = makeProjection(W, H, { top: 64, bottom: 222, nearScale: 15.5, farScale: 11.2, depthMax: 11 });

const SKIN = ['#8d5a3b', '#c68642', '#e0ac69', '#5b3a29'];
const DIGITS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'], ':': ['0', '1', '0', '1', '0'], '-': ['000', '000', '111', '000', '000'],
};

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, c: string, scale = 1) {
  let cx = Math.round(x);
  for (const ch of s) {
    const g = DIGITS[ch];
    if (!g) {
      cx += 2 * scale;
      continue;
    }
    g.forEach((row, ry) => [...row].forEach((b, rx) => b === '1' && px(ctx, cx + rx * scale, y + ry * scale, scale, scale, c)));
    cx += (g[0]!.length + 1) * scale;
  }
}

function crowd(ctx: CanvasRenderingContext2D, t: number, cheer: number) {
  // Tribün: üç sıra seyirci, gol olunca zıplar.
  px(ctx, 0, 0, W, 56, '#1b1033');
  const shirts = ['#e11d48', '#2563eb', '#facc15', '#f8fafc', '#16a34a', '#a855f7', '#f97316'];
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 22; i++) {
      const x = i * 9.5 + (row % 2) * 4 + 2;
      const seed = (i * 7 + row * 13) % 17;
      const bob = cheer > 0 ? Math.round(Math.abs(Math.sin(t * 12 + seed)) * 3 * cheer) : Math.round(Math.sin(t * 2 + seed) * 0.6);
      const y = 4 + row * 11 - bob;
      px(ctx, x, y + 6, 6, 6, shirts[seed % shirts.length]!);
      px(ctx, x + 1, y + 1, 4, 5, SKIN[seed % 4]!);
      if (cheer > 0 && seed % 3 === 0) px(ctx, x - 1, y - 1, 1, 4, SKIN[seed % 4]!);
    }
  }
  // Reklam bandı
  px(ctx, 0, 50, W, 9, '#0f172a');
  for (let i = -1; i < 11; i++) px(ctx, i * 20 + ((t * 20) % 20), 52, 10, 4, i % 2 ? '#f97316' : '#38bdf8');
}

function floor(ctx: CanvasRenderingContext2D) {
  // Parke: perspektifli tahta şeritler.
  for (let y = -0.4; y <= 14; y += 0.25) {
    const a = project(P, -0.6, y);
    const b = project(P, 15.6, y);
    const c = project(P, 15.6, y + 0.25);
    const stripe = Math.floor(y * 4) % 3;
    ctx.fillStyle = stripe === 0 ? '#c98b4a' : stripe === 1 ? '#d39752' : '#bf8143';
    ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.round(b.x - a.x), Math.max(1, Math.round(c.y - a.y) + 1));
  }
  // Boyalı alan
  for (let y = 0; y <= 5.8; y += 0.1) {
    const a = project(P, 5.05, y);
    const b = project(P, 9.95, y);
    const c = project(P, 9.95, y + 0.1);
    ctx.fillStyle = '#b4472e';
    ctx.fillRect(Math.round(a.x), Math.round(a.y), Math.round(b.x - a.x), Math.max(1, Math.round(c.y - a.y) + 1));
  }
  // Çizgiler (piksel piksel)
  ctx.fillStyle = '#fdf6e3';
  for (const line of courtLines()) for (const q of densify(line, 0.08)) {
    const s = project(P, q.x, q.y);
    ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
  }
}

function hoop(ctx: CanvasRenderingContext2D, t: number, swish: number) {
  const base = project(P, BASKET.x, -0.4);
  const rim = project(P, BASKET.x, BASKET.y, RIM_HEIGHT);
  const s = rim.s;
  // Direk ve pano
  px(ctx, base.x - 2, rim.y - 12, 4, base.y - rim.y + 10, '#334155');
  const bw = Math.round(1.8 * s);
  const bh = Math.round(1.05 * s);
  px(ctx, rim.x - bw / 2, rim.y - bh - 2, bw, bh, '#f1f5f9');
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(rim.x - bw / 2) + 0.5, Math.round(rim.y - bh - 2) + 0.5, bw - 1, bh - 1);
  ctx.strokeStyle = '#dc2626';
  ctx.strokeRect(Math.round(rim.x - 0.3 * s) + 0.5, Math.round(rim.y - 0.5 * s - 2) + 0.5, Math.round(0.6 * s), Math.round(0.45 * s));
  // File (sallanır)
  const rw = Math.round(0.5 * s);
  for (let i = 0; i < 5; i++) {
    const wave = swish > 0 ? Math.round(Math.sin(t * 30 + i) * swish * 2) : 0;
    px(ctx, rim.x - rw / 2 + i * (rw / 4) + wave * 0.5, rim.y + 1, 1, 6 + (i % 2), '#e2e8f0');
  }
  px(ctx, rim.x - rw / 2, rim.y - 1, rw + 1, 2, '#f97316');
}

function sprite(ctx: CanvasRenderingContext2D, p: Player, s: MatchState, colors: { main: string; trim: string }, idx: number) {
  const f = project(P, p.pos.x, p.pos.y);
  // Uzaktaki oyuncu bir boy küçük (perspektif), yakındaki büyük.
  const big = f.s > 13.4 ? 1 : 0;
  const w = 10 + big * 2;
  const h = 20 + big * 3;
  const jump = p.action.kind === 'shoot' && s.time - p.action.at < 0.45 ? Math.round(Math.sin(((s.time - p.action.at) / 0.45) * Math.PI) * 5) : 0;
  const x = Math.round(f.x - w / 2);
  const y = Math.round(f.y - h) - jump;
  const speed = Math.hypot(p.vel.x, p.vel.y);
  const frame = speed > 0.4 ? Math.floor(s.time * 10 + idx) % 4 : 0;
  const shooting = jump > 0 || (p.action.kind === 'shoot' && s.time - p.action.at < 0.45);
  const skin = SKIN[idx % SKIN.length]!;
  const ink = '#0b0b14';
  // Gölge
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x, Math.round(f.y) - 1, w, 2);
  const leg = [0, 1, 0, -1][frame]!;
  // Dış çizgi (siluet) — piksel oyunlardaki gibi karakteri zeminden ayırır.
  px(ctx, x - 1, y + 5, w + 2, h - 10, ink);
  px(ctx, x + 1, y - 2, w - 2, 8, ink);
  // Bacaklar (koşu döngüsü)
  px(ctx, x + 2 + leg, y + h - 7, 3, 6, skin);
  px(ctx, x + w - 5 - leg, y + h - 7, 3, 6, skin);
  px(ctx, x + 1 + leg, y + h - 1, 4, 2, '#f8fafc');
  px(ctx, x + w - 5 - leg, y + h - 1, 4, 2, '#f8fafc');
  // Şort ve forma
  px(ctx, x + 1, y + h - 11, w - 2, 5, colors.trim);
  px(ctx, x, y + 5, w, h - 15, colors.main);
  px(ctx, x, y + 5, w, 1, colors.trim);
  px(ctx, x + w - 2, y + 6, 1, h - 17, 'rgba(0,0,0,0.25)');
  // Numara
  text(ctx, String(p.number % 10), x + w / 2 - 1, y + 7, colors.trim);
  // Kollar
  if (shooting) {
    px(ctx, x - 1, y - 4, 2, 9, skin);
    px(ctx, x + w - 1, y - 4, 2, 9, skin);
  } else {
    px(ctx, x - 2, y + 6, 2, 6 + (frame % 2), skin);
    px(ctx, x + w, y + 6, 2, 6 + ((frame + 1) % 2), skin);
  }
  // Baş ve saç
  px(ctx, x + 2, y - 1, w - 4, 6, skin);
  px(ctx, x + 2, y - 2, w - 4, 2, '#1f1300');
  px(ctx, x + (p.facing.x > 0 ? w - 5 : 3), y + 1, 1, 1, '#000');
  px(ctx, x + (p.facing.x > 0 ? w - 3 : 5), y + 1, 1, 1, '#000');
  return { x: f.x, top: y - 2 };
}

function ball(ctx: CanvasRenderingContext2D, s: MatchState) {
  const g = project(P, s.ballPos.x, s.ballPos.y);
  const b = project(P, s.ballPos.x, s.ballPos.y, s.ballZ);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(Math.round(g.x) - 2, Math.round(g.y), 4, 1);
  px(ctx, b.x - 3, b.y - 4, 6, 6, '#0b0b14');
  px(ctx, b.x - 2, b.y - 3, 4, 4, '#f97316');
  px(ctx, b.x - 2, b.y - 3, 1, 1, '#fdba74');
  px(ctx, b.x, b.y - 3, 1, 4, '#7c2d12');
}

export function PixelRenderer({ state, tick, homeColor }: RendererProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const s = state;
    const lastScore = [...s.events].reverse().find((e) => e.kind === 'score');
    const sinceScore = lastScore ? s.time - lastScore.at : 99;
    const cheer = sinceScore < 1.6 ? 1 - sinceScore / 1.6 : 0;
    crowd(ctx, s.time, cheer);
    floor(ctx);
    hoop(ctx, s.time, cheer);
    // Önerilen yer (sanal koç): yanıp sönen halka
    if (s.ghost && Math.floor(s.time * 3) % 2 === 0) {
      const gp = project(P, s.ghost.x, s.ghost.y);
      ctx.fillStyle = '#4ade80';
      for (let a = 0; a < 12; a++) ctx.fillRect(Math.round(gp.x + Math.cos(a / 1.9) * 6), Math.round(gp.y + Math.sin(a / 1.9) * 3), 1, 1);
    }
    const colors = {
      home: { main: homeColor, trim: '#f8fafc' },
      away: { main: '#1e293b', trim: '#facc15' },
    };
    const holder = holderOf(s);
    const order = [...s.players].sort((a, b) => a.pos.y - b.pos.y);
    let ballDrawn = false;
    for (const [i, p] of order.entries()) {
      if (!ballDrawn && s.ballPos.y < p.pos.y && holder?.id !== p.id) {
        ball(ctx, s);
        ballDrawn = true;
      }
      const head = sprite(ctx, p, s, p.team === 'home' ? colors.home : colors.away, i);
      if (p.human) {
        // Kontrol ettiğin oyuncu: başının üstünde zıplayan ok.
        const by = head.top - 6 - (Math.floor(s.time * 4) % 2);
        px(ctx, head.x - 2, by, 5, 1, '#facc15');
        px(ctx, head.x - 1, by + 1, 3, 1, '#facc15');
        px(ctx, head.x, by + 2, 1, 1, '#facc15');
      }
      if (holder?.id === p.id) {
        ball(ctx, s);
        ballDrawn = true;
      }
    }
    if (!ballDrawn) ball(ctx, s);
    // Piksel skor tabelası
    px(ctx, W / 2 - 34, 2, 68, 13, '#020617');
    px(ctx, W / 2 - 33, 3, 66, 11, '#111827');
    text(ctx, String(s.score.home).padStart(2, '0'), W / 2 - 28, 6, homeColor === '#1e293b' ? '#f8fafc' : homeColor);
    text(ctx, '-', W / 2 - 3, 6, '#94a3b8');
    text(ctx, String(s.score.away).padStart(2, '0'), W / 2 + 12, 6, '#facc15');
    const sc = Math.max(0, Math.ceil(s.shotClock));
    text(ctx, String(sc).padStart(2, '0'), W - 18, 6, sc <= 5 ? '#f87171' : '#fbbf24');
  }, [state, tick, homeColor]);
  return <canvas ref={ref} width={W} height={H} className="match-canvas pixel" aria-hidden="true" />;
}
