import { useEffect, useRef } from 'react';
import { BASKET, RIM_HEIGHT, holderOf, type MatchState, type Player } from '../engine';
import { courtLines, densify, makeProjection, project, type Projection } from './project';
import type { RendererProps } from './types';

/**
 * Renderer C — Modern 2.5D. Yüksek çözünürlüklü tuval, perspektif kamera, gradyanlar,
 * yumuşak gölgeler ve stilize karakterler. Hepsi kodla çizilir. GEÇİCİ SANAT: nihai
 * karakter tasarımı değildir; yaklaşımın değerlendirilmesi içindir.
 */
const SKIN = ['#8d5a3b', '#c68642', '#e0ac69', '#6b4430'];

function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function drawArena(ctx: CanvasRenderingContext2D, P: Projection, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, P.top + 20);
  bg.addColorStop(0, '#0b1020');
  bg.addColorStop(1, '#27324d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // Işıklar
  for (let i = 0; i < 6; i++) {
    const x = (w / 6) * (i + 0.5);
    const g = ctx.createRadialGradient(x, 8, 0, x, 8, w * 0.18);
    g.addColorStop(0, 'rgba(255,248,220,0.55)');
    g.addColorStop(1, 'rgba(255,248,220,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - w * 0.2, 0, w * 0.4, P.top);
  }
  // Tribün silüeti
  ctx.fillStyle = '#1a2238';
  for (let i = 0; i < 60; i++) {
    const x = (i / 60) * w;
    const y = P.top - 26 + ((i * 37) % 9);
    ctx.beginPath();
    ctx.arc(x, y, w / 110, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, P.top - 14, w, 12);
}

function drawFloor(ctx: CanvasRenderingContext2D, P: Projection) {
  const corners = [project(P, -0.8, -0.6), project(P, 15.8, -0.6), project(P, 15.8, 14.4), project(P, -0.8, 14.4)];
  const g = ctx.createLinearGradient(0, corners[0]!.y, 0, corners[2]!.y);
  g.addColorStop(0, '#b97a3f');
  g.addColorStop(1, '#e0a565');
  ctx.fillStyle = g;
  ctx.beginPath();
  corners.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
  ctx.closePath();
  ctx.fill();
  // Tahta çizgileri (perspektife uyan boyuna çizgiler)
  ctx.strokeStyle = 'rgba(120,70,30,0.18)';
  ctx.lineWidth = 1;
  for (let x = -0.8; x <= 15.8; x += 0.45) {
    const a = project(P, x, -0.6);
    const b = project(P, x, 14.4);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Boyalı alan
  const paint = [project(P, 5.05, 0), project(P, 9.95, 0), project(P, 9.95, 5.8), project(P, 5.05, 5.8)];
  ctx.fillStyle = 'rgba(37,99,235,0.55)';
  ctx.beginPath();
  paint.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
  ctx.closePath();
  ctx.fill();
  // Çizgiler
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  for (const line of courtLines()) {
    const pts = densify(line, 0.2).map((q) => project(P, q.x, q.y));
    ctx.lineWidth = Math.max(1.5, pts[0]!.s * 0.06);
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.stroke();
  }
  // Kenar parlaması (vinyet)
  const v = ctx.createRadialGradient(P.w / 2, P.h * 0.65, P.w * 0.2, P.w / 2, P.h * 0.65, P.w * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, P.w, P.h);
}

function drawHoop(ctx: CanvasRenderingContext2D, P: Projection, swish: number, t: number) {
  const rim = project(P, BASKET.x, BASKET.y, RIM_HEIGHT);
  const base = project(P, BASKET.x, -0.5);
  const s = rim.s;
  ctx.fillStyle = '#475569';
  ctx.fillRect(base.x - s * 0.08, rim.y - s * 0.6, s * 0.16, base.y - rim.y + s * 0.6);
  const bw = s * 1.8;
  const bh = s * 1.05;
  ctx.fillStyle = 'rgba(226,232,240,0.85)';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, s * 0.04);
  ctx.beginPath();
  ctx.roundRect(rim.x - bw / 2, rim.y - bh - s * 0.12, bw, bh, s * 0.05);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#dc2626';
  ctx.strokeRect(rim.x - s * 0.3, rim.y - s * 0.6, s * 0.6, s * 0.45);
  // File
  ctx.strokeStyle = 'rgba(248,250,252,0.9)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const x0 = rim.x - s * 0.24 + (i / 6) * s * 0.48;
    const wave = Math.sin(t * 25 + i) * swish * s * 0.05;
    ctx.beginPath();
    ctx.moveTo(x0, rim.y);
    ctx.lineTo(rim.x + (x0 - rim.x) * 0.6 + wave, rim.y + s * 0.45);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath();
  ctx.ellipse(rim.x, rim.y, s * 0.25, s * 0.07, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPlayer(ctx: CanvasRenderingContext2D, P: Projection, p: Player, s: MatchState, color: string, trim: string, idx: number) {
  const f = project(P, p.pos.x, p.pos.y);
  const u = f.s; // 1 m = u px
  // Yumuşak gölge
  const sh = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, u * 0.45);
  sh.addColorStop(0, 'rgba(0,0,0,0.38)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(f.x, f.y, u * 0.45, u * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  const speed = Math.hypot(p.vel.x, p.vel.y);
  const ph = s.time * 11 + idx * 1.7;
  const swing = speed > 0.4 ? Math.sin(ph) * u * 0.12 : 0;
  const rebounding = p.action.kind === 'rebound' && s.time - p.action.at < 0.45;
  const shooting = (p.action.kind === 'shoot' && s.time - p.action.at < 0.5) || rebounding;
  const jump = shooting ? Math.sin(Math.min(1, (s.time - p.action.at) / 0.5) * Math.PI) * u * 0.35 : 0;
  const skin = SKIN[idx % SKIN.length]!;
  const footY = f.y - jump;
  const hip = footY - u * 0.85;
  const shoulder = footY - u * 1.45;
  // Bacaklar
  ctx.strokeStyle = skin;
  ctx.lineCap = 'round';
  ctx.lineWidth = u * 0.13;
  ctx.beginPath();
  ctx.moveTo(f.x - u * 0.1, hip);
  ctx.lineTo(f.x - u * 0.12 + swing, footY - u * 0.05);
  ctx.moveTo(f.x + u * 0.1, hip);
  ctx.lineTo(f.x + u * 0.12 - swing, footY - u * 0.05);
  ctx.stroke();
  // Ayakkabılar
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.ellipse(f.x - u * 0.12 + swing, footY - u * 0.03, u * 0.1, u * 0.05, 0, 0, Math.PI * 2);
  ctx.ellipse(f.x + u * 0.12 - swing, footY - u * 0.03, u * 0.1, u * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  // Gövde (forma + şort), ışıklı gradyan
  const body = ctx.createLinearGradient(f.x - u * 0.3, 0, f.x + u * 0.3, 0);
  body.addColorStop(0, shade(color, 1.25));
  body.addColorStop(1, shade(color, 0.75));
  ctx.fillStyle = shade(color, 0.6);
  ctx.beginPath();
  ctx.roundRect(f.x - u * 0.26, hip - u * 0.05, u * 0.52, u * 0.3, u * 0.08);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(f.x - u * 0.27, shoulder, u * 0.54, hip - shoulder + u * 0.02, u * 0.14);
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.font = `900 ${Math.round(u * 0.32)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(String(p.number), f.x, shoulder + u * 0.38);
  // Kollar
  ctx.strokeStyle = skin;
  ctx.lineWidth = u * 0.11;
  ctx.beginPath();
  if (shooting) {
    ctx.moveTo(f.x - u * 0.24, shoulder + u * 0.08);
    ctx.lineTo(f.x - u * 0.12, shoulder - u * 0.45);
    ctx.moveTo(f.x + u * 0.24, shoulder + u * 0.08);
    ctx.lineTo(f.x + u * 0.12, shoulder - u * 0.5);
  } else {
    ctx.moveTo(f.x - u * 0.26, shoulder + u * 0.08);
    ctx.lineTo(f.x - u * 0.34 - swing * 0.5, shoulder + u * 0.5);
    ctx.moveTo(f.x + u * 0.26, shoulder + u * 0.08);
    ctx.lineTo(f.x + u * 0.34 + swing * 0.5, shoulder + u * 0.5);
  }
  ctx.stroke();
  // Baş
  const head = ctx.createRadialGradient(f.x - u * 0.05, shoulder - u * 0.22, u * 0.02, f.x, shoulder - u * 0.18, u * 0.2);
  head.addColorStop(0, shade(skin, 1.25));
  head.addColorStop(1, skin);
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.arc(f.x, shoulder - u * 0.18, u * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f130a';
  ctx.beginPath();
  ctx.arc(f.x, shoulder - u * 0.24, u * 0.16, Math.PI, Math.PI * 2);
  ctx.fill();
  return { x: f.x, top: shoulder - u * 0.4, u };
}

function drawBall(ctx: CanvasRenderingContext2D, P: Projection, s: MatchState) {
  const g = project(P, s.ballPos.x, s.ballPos.y);
  const b = project(P, s.ballPos.x, s.ballPos.y, s.ballZ);
  const r = Math.max(3, b.s * 0.13);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y, r, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  const grad = ctx.createRadialGradient(b.x - r * 0.35, b.y - r * 0.35, r * 0.1, b.x, b.y, r);
  grad.addColorStop(0, '#fdba74');
  grad.addColorStop(1, '#c2410c');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,25,5,0.8)';
  ctx.lineWidth = Math.max(0.8, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(b.x - r, b.y);
  ctx.lineTo(b.x + r, b.y);
  ctx.moveTo(b.x, b.y - r);
  ctx.lineTo(b.x, b.y + r);
  ctx.stroke();
}

export function ModernRenderer({ state, tick, homeColor }: RendererProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = c.clientWidth || 360;
    const cssH = Math.round(cssW * 1.0);
    if (c.width !== Math.round(cssW * dpr)) {
      c.width = Math.round(cssW * dpr);
      c.height = Math.round(cssH * dpr);
    }
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = makeProjection(cssW, cssH, { top: cssH * 0.24, bottom: cssH * 0.98, nearScale: cssW / 15, farScale: cssW / 20, depthMax: 11 });
    const s = state;
    const lastScore = [...s.events].reverse().find((e) => e.kind === 'score');
    const since = lastScore ? s.time - lastScore.at : 99;
    drawArena(ctx, P, cssW, cssH);
    drawFloor(ctx, P);
    drawHoop(ctx, P, since < 1.2 ? 1 - since / 1.2 : 0, s.time);
    if (s.ghost) {
      const gp = project(P, s.ghost.x, s.ghost.y);
      ctx.strokeStyle = `rgba(74,222,128,${0.5 + Math.sin(s.time * 6) * 0.3})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(gp.x, gp.y, gp.s * 0.5, gp.s * 0.18, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const holder = holderOf(s);
    const order = [...s.players].sort((a, b) => a.pos.y - b.pos.y);
    let ballDrawn = false;
    for (const [i, p] of order.entries()) {
      if (!ballDrawn && s.ballPos.y < p.pos.y && holder?.id !== p.id) {
        drawBall(ctx, P, s);
        ballDrawn = true;
      }
      const opt = s.passOptions.find((o) => o.to === p.id);
      if (opt) {
        const f = project(P, p.pos.x, p.pos.y);
        ctx.strokeStyle = opt.open ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.s * 0.5, f.s * 0.18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (p.screen?.state === 'set') {
        const f = project(P, p.pos.x, p.pos.y);
        ctx.fillStyle = 'rgba(124,58,237,0.35)';
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.s * 0.55, f.s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (p.human && p.team === 'home') {
        const f = project(P, p.pos.x, p.pos.y);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.s * 0.42, f.s * 0.15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawPlayer(ctx, P, p, s, p.team === 'home' ? homeColor : '#1e293b', p.team === 'home' ? '#ffffff' : '#facc15', i);
      if (holder?.id === p.id) {
        drawBall(ctx, P, s);
        ballDrawn = true;
      }
    }
    if (!ballDrawn) drawBall(ctx, P, s);
  }, [state, tick, homeColor]);
  return <canvas ref={ref} className="match-canvas modern" aria-hidden="true" />;
}
