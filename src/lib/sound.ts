/**
 * A tiny Web Audio synth. Nothing is downloaded: every click, fanfare and
 * sparkle is generated from oscillators and filtered noise at call time.
 *
 * Browsers only allow audio after a real user gesture, so call unlock() from
 * the first click (App does it on pointerdown).
 */
import type { Gender } from '../types';

export interface SoundOptions {
  enabled: boolean;
  /** 0..1 */
  volume: number;
}

interface ToneOptions {
  freq: number;
  dur?: number;
  type?: OscillatorType;
  vol?: number;
  at?: number;
  /** Glide to this frequency by the end of the note. */
  to?: number;
  /** Low-pass cutoff, for the softer brassy notes. */
  lp?: number;
}

interface NoiseOptions {
  dur?: number;
  vol?: number;
  at?: number;
  freq?: number;
  to?: number;
  q?: number;
  type?: BiquadFilterType;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted: boolean;

  constructor(private readonly options: SoundOptions) {
    this.muted = !options.enabled;
  }

  /**
   * Muting is just a flag. The context is created on the first real gesture
   * (see `unlock`), never at load: iOS wants audio to start inside a tap.
   */
  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  /** Creates or resumes the context. Safe to call on every gesture. */
  unlock(): void {
    this.ensure();
  }

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext;
        if (!Ctor) return null;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.options.volume;
        this.master.connect(this.ctx.destination);
      }
      // iOS suspends (or interrupts) the context when the tab is backgrounded or
      // a call comes in, so resume on every gesture rather than only the first.
      if (this.ctx.state !== 'running') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(o: ToneOptions): void {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;

    const start = ctx.currentTime + (o.at ?? 0);
    const dur = o.dur ?? 0.2;
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.freq, start);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), start + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(o.vol ?? 0.15, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    let tail: AudioNode = osc;
    if (o.lp) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = o.lp;
      filter.Q.value = 0.8;
      osc.connect(filter);
      tail = filter;
    }
    tail.connect(gain);
    gain.connect(this.master);

    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  private noise(o: NoiseOptions): void {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;

    const start = ctx.currentTime + (o.at ?? 0);
    const dur = o.dur ?? 0.3;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = o.type ?? 'bandpass';
    filter.frequency.setValueAtTime(o.freq ?? 1200, start);
    if (o.to) filter.frequency.exponentialRampToValueAtTime(o.to, start + dur);
    filter.Q.value = o.q ?? 1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(o.vol ?? 0.12, start + dur * 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    source.start(start);
    source.stop(start + dur + 0.02);
  }

  /** Small tick for buttons and step changes. */
  click(): void {
    this.tone({ freq: 520, to: 680, dur: 0.07, type: 'square', vol: 0.09 });
  }

  /** Airy sweep used while one screen wipes into the next. */
  whoosh(): void {
    this.noise({ dur: 0.36, vol: 0.09, freq: 480, to: 2600, q: 0.7 });
    this.tone({ freq: 300, to: 520, dur: 0.2, type: 'sine', vol: 0.045 });
  }

  /** Low, deliberate thunk when mom locks a side in. */
  pick(): void {
    this.tone({ freq: 190, to: 110, dur: 0.16, type: 'triangle', vol: 0.18 });
    this.tone({ freq: 560, dur: 0.09, type: 'sine', vol: 0.07, at: 0.02 });
  }

  pop(): void {
    this.tone({ freq: 880, to: 1400, dur: 0.06, type: 'triangle', vol: 0.09 });
  }

  vote(pick: Gender): void {
    if (pick === 'boy') {
      this.tone({ freq: 392, to: 523, dur: 0.1, type: 'square', vol: 0.12, lp: 2400 });
      this.tone({ freq: 659, dur: 0.16, type: 'triangle', vol: 0.11, at: 0.09 });
      return;
    }
    this.tone({ freq: 523, to: 784, dur: 0.1, type: 'sine', vol: 0.14 });
    this.tone({ freq: 1046, dur: 0.16, type: 'sine', vol: 0.1, at: 0.08 });
    this.tone({ freq: 1568, dur: 0.18, type: 'sine', vol: 0.06, at: 0.16 });
  }

  undo(): void {
    this.tone({ freq: 420, to: 210, dur: 0.14, type: 'sine', vol: 0.1 });
  }

  /** Countdown blip. `n` counts 3 -> 1, rising as it goes. */
  beep(n: number): void {
    this.tone({ freq: 420 + (3 - n) * 110, dur: 0.17, type: 'square', vol: 0.12, lp: 3000 });
  }

  /** The two celebrations are deliberately different pieces of music. */
  reveal(pick: Gender): void {
    if (pick === 'boy') {
      // Punchy ascending fanfare with a low thump and a cymbal wash.
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        this.tone({ freq, dur: 0.3, type: 'sawtooth', vol: 0.13, at: i * 0.11, lp: 2600 });
        this.tone({ freq: freq / 2, dur: 0.32, type: 'triangle', vol: 0.1, at: i * 0.11 });
      });
      this.tone({ freq: 90, to: 55, dur: 0.5, type: 'sine', vol: 0.3 });
      // Three kicks underneath, so the boy version lands with weight.
      [0.02, 0.24, 0.46].forEach((at) => {
        this.tone({ freq: 120, to: 48, dur: 0.22, type: 'sine', vol: 0.24, at });
      });
      this.noise({ dur: 1.1, vol: 0.1, freq: 5200, type: 'highpass', at: 0.02 });
      this.noise({ dur: 0.9, vol: 0.09, freq: 900, to: 4000, at: 0.05 });
      return;
    }
    // Sparkly bell arpeggio, softer and higher, with a shimmer tail.
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((freq, i) => {
      this.tone({ freq, dur: 0.42, type: 'sine', vol: 0.13, at: i * 0.085 });
      this.tone({ freq: freq * 2, dur: 0.3, type: 'sine', vol: 0.045, at: i * 0.085 });
    });
    this.tone({ freq: 130.8, dur: 0.6, type: 'triangle', vol: 0.12 });
    // A quick harp run on top, which is what makes the girl version sparkle.
    for (let i = 0; i < 12; i += 1) {
      this.tone({ freq: 1046.5 * Math.pow(2, i / 12), dur: 0.18, type: 'sine', vol: 0.035, at: 0.12 + i * 0.045 });
    }
    this.noise({ dur: 1.4, vol: 0.07, freq: 7000, type: 'highpass', at: 0.1 });
  }

  /** Light cheer for the results screen. */
  cheer(): void {
    this.noise({ dur: 1.2, vol: 0.06, freq: 1400, to: 3400, q: 0.7 });
    [659.25, 783.99, 987.77].forEach((freq, i) => {
      this.tone({ freq, dur: 0.3, type: 'triangle', vol: 0.07, at: 0.1 + i * 0.08 });
    });
  }
}
