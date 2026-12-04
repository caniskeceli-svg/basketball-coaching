import { loadSoundPrefs } from '../match/sound';
import type { Cue } from './types';

/**
 * Game Center sesleri: Web Audio ile anlık üretilir (ses dosyası yok). Maç simülatörüyle aynı
 * ses ayarını (seviye, sessiz) kullanır. Tarayıcı sesi ancak ilk dokunuştan sonra açar.
 */
type Tone = { f: number; to?: number; d: number; type?: OscillatorType; v?: number; delay?: number; noise?: boolean };

const TONES: Record<Cue, Tone[]> = {
  bounce: [{ f: 140, to: 90, d: 0.07, type: 'sine', v: 0.5 }],
  swish: [{ f: 0, d: 0.22, noise: true, v: 0.25 }, { f: 880, to: 1320, d: 0.12, type: 'triangle', v: 0.25, delay: 0.05 }],
  score: [{ f: 523, d: 0.09, type: 'square', v: 0.18 }, { f: 784, d: 0.12, type: 'square', v: 0.18, delay: 0.08 }],
  miss: [{ f: 300, to: 160, d: 0.22, type: 'sawtooth', v: 0.15 }],
  rim: [{ f: 420, to: 380, d: 0.12, type: 'square', v: 0.16 }],
  whistle: [{ f: 2200, to: 2400, d: 0.25, type: 'sine', v: 0.18 }],
  combo: [{ f: 660, d: 0.07, type: 'square', v: 0.16 }, { f: 880, d: 0.07, type: 'square', v: 0.16, delay: 0.07 }, { f: 1175, d: 0.1, type: 'square', v: 0.16, delay: 0.14 }],
  power: [{ f: 200, to: 900, d: 0.35, type: 'sawtooth', v: 0.14 }],
  hit: [{ f: 180, to: 60, d: 0.12, type: 'square', v: 0.22 }],
  buzzer: [{ f: 220, d: 0.6, type: 'sawtooth', v: 0.2 }],
  win: [{ f: 523, d: 0.12, type: 'triangle', v: 0.22 }, { f: 659, d: 0.12, type: 'triangle', v: 0.22, delay: 0.12 }, { f: 784, d: 0.12, type: 'triangle', v: 0.22, delay: 0.24 }, { f: 1047, d: 0.3, type: 'triangle', v: 0.22, delay: 0.36 }],
  lose: [{ f: 392, d: 0.18, type: 'triangle', v: 0.2 }, { f: 330, d: 0.18, type: 'triangle', v: 0.2, delay: 0.18 }, { f: 262, d: 0.35, type: 'triangle', v: 0.2, delay: 0.36 }],
  tick: [{ f: 1000, d: 0.03, type: 'square', v: 0.1 }],
  dunk: [{ f: 90, to: 40, d: 0.3, type: 'square', v: 0.3 }, { f: 0, d: 0.3, noise: true, v: 0.3 }],
  steal: [{ f: 900, to: 300, d: 0.15, type: 'square', v: 0.16 }],
};

class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  played: Cue[] = [];
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const AC = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate / 2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch { this.ctx = null; }
  }
  play(cue: Cue) {
    this.played.push(cue);
    if (this.played.length > 50) this.played.shift();
    const prefs = loadSoundPrefs();
    if (!this.ctx || !this.master || prefs.muted || prefs.volume <= 0) return;
    this.master.gain.value = prefs.volume * 0.8;
    const now = this.ctx.currentTime;
    for (const t of TONES[cue]) {
      const start = now + (t.delay ?? 0);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(t.v ?? 0.2, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + t.d);
      g.connect(this.master);
      if (t.noise && this.noise) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise;
        src.connect(g);
        src.start(start);
        src.stop(start + t.d);
      } else {
        const o = this.ctx.createOscillator();
        o.type = t.type ?? 'sine';
        o.frequency.setValueAtTime(t.f, start);
        if (t.to) o.frequency.exponentialRampToValueAtTime(t.to, start + t.d);
        o.connect(g);
        o.start(start);
        o.stop(start + t.d + 0.02);
      }
    }
  }
}

export const sfx = new Sfx();
