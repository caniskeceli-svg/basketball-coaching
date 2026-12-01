import type { GameEvent, MatchState } from './engine';

/**
 * Maç sesleri: Web Audio ile anlık üretilir (ses dosyası yok, lisans sorunu yok).
 * Ses seviyesi ve sessiz mod cihazda saklanır (localStorage; okunamazsa varsayılan kullanılır).
 */
export type SoundKind = 'dribble' | 'pass' | 'catch' | 'rim' | 'swish' | 'whistle' | 'cheer' | 'ooh' | 'buzzer' | 'start' | 'steal';

const KEY = 'basket-taktik.sound';
export type SoundPrefs = { volume: number; muted: boolean };

export function loadSoundPrefs(): SoundPrefs {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<SoundPrefs> | null;
    if (o && typeof o.volume === 'number') return { volume: Math.min(1, Math.max(0, o.volume)), muted: !!o.muted };
  } catch {
    /* gizli sekme vb. */
  }
  return { volume: 0.6, muted: false };
}

export function saveSoundPrefs(p: SoundPrefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* önemli değil */
  }
}

export class MatchSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  prefs: SoundPrefs = loadSoundPrefs();
  private lastBounce = 0;
  private wasLow = false;
  private eventIdx = 0;
  private lastKind = '';
  /** Son çalınan sesler (testler ve hata ayıklama için). */
  played: SoundKind[] = [];

  /** Tarayıcılar sesi ancak kullanıcı dokunduktan sonra açar. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.applyVolume();
    const len = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  setPrefs(p: SoundPrefs) {
    this.prefs = p;
    saveSoundPrefs(p);
    this.applyVolume();
  }

  private applyVolume() {
    if (this.master) this.master.gain.value = this.prefs.muted ? 0 : this.prefs.volume;
  }

  close() {
    void this.ctx?.close();
    this.ctx = null;
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, at = 0, slideTo?: number) {
    const c = this.ctx;
    if (!c || !this.master) return;
    const t = c.currentTime + at;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, gain: number, filter: number, at = 0, q = 1, type: BiquadFilterType = 'bandpass') {
    const c = this.ctx;
    if (!c || !this.master || !this.noiseBuf) return;
    const t = c.currentTime + at;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = filter;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.08, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  play(k: SoundKind) {
    this.played.push(k);
    if (this.played.length > 50) this.played.shift();
    if (!this.ctx || this.prefs.muted) return;
    switch (k) {
      case 'dribble':
        this.tone(140, 0.09, 'sine', 0.5, 0, 70);
        this.noise(0.05, 0.15, 400, 0, 2);
        break;
      case 'pass':
        this.noise(0.18, 0.12, 1800, 0, 0.8);
        break;
      case 'catch':
        this.tone(220, 0.06, 'triangle', 0.25, 0, 160);
        break;
      case 'steal':
        this.tone(500, 0.08, 'square', 0.12, 0, 900);
        break;
      case 'rim':
        this.tone(420, 0.35, 'triangle', 0.25);
        this.tone(637, 0.25, 'sine', 0.15, 0.01);
        this.noise(0.08, 0.2, 2500, 0, 3);
        break;
      case 'swish':
        this.noise(0.35, 0.3, 3500, 0, 0.6, 'highpass');
        break;
      case 'whistle':
        this.tone(2900, 0.5, 'sine', 0.18);
        this.tone(3050, 0.5, 'sine', 0.12);
        break;
      case 'cheer':
        this.noise(1.6, 0.35, 900, 0, 0.4);
        this.noise(1.2, 0.2, 2200, 0.1, 0.5);
        break;
      case 'ooh':
        this.noise(0.9, 0.2, 500, 0, 1.2, 'lowpass');
        break;
      case 'buzzer':
        this.tone(180, 1.1, 'sawtooth', 0.2);
        this.tone(184, 1.1, 'square', 0.1);
        break;
      case 'start':
        this.tone(523, 0.12, 'square', 0.12);
        this.tone(659, 0.12, 'square', 0.12, 0.13);
        this.tone(784, 0.25, 'square', 0.12, 0.26);
        break;
    }
  }

  /** Maç durumuna göre sesleri çalar: yeni olaylar + top sektirme. Her karede çağrılır. */
  update(s: MatchState) {
    if (this.eventIdx > s.events.length) this.eventIdx = 0;
    for (let i = this.eventIdx; i < s.events.length; i++) this.onEvent(s.events[i]!, s);
    this.eventIdx = s.events.length;
    // Top sektirme: top yere değdiği an.
    const low = s.ball.kind === 'held' && s.ballZ < 0.25;
    if (low && !this.wasLow && s.time - this.lastBounce > 0.18) {
      this.lastBounce = s.time;
      this.play('dribble');
    }
    this.wasLow = low;
    if (s.ball.kind === 'pass' && this.lastKind !== 'pass') this.play('pass');
    if (s.ball.kind === 'held' && this.lastKind === 'pass') this.play('catch');
    this.lastKind = s.ball.kind;
  }

  private onEvent(e: GameEvent, s: MatchState) {
    switch (e.kind) {
      case 'start':
        this.play('start');
        this.play('whistle');
        break;
      case 'score':
        this.play('swish');
        if (e.team === 'home') this.play('cheer');
        break;
      case 'rim':
        this.play('rim');
        break;
      case 'miss':
        if (s.players.find((p) => p.id === e.by)?.team === 'home') this.play('ooh');
        break;
      case 'foul':
      case 'outOfBounds':
      case 'shotClock':
        this.play('whistle');
        break;
      case 'steal':
        this.play('steal');
        break;
      case 'end':
        this.play('buzzer');
        break;
      default:
    }
  }
}
