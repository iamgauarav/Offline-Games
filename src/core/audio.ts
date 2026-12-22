// Procedural Web Audio API synthesizer — zero external audio files required (100% offline).

type SoundName =
  | 'click'
  | 'dice'
  | 'step'
  | 'capture'
  | 'ladder'
  | 'snake'
  | 'blockPlace'
  | 'lineClear'
  | 'coin'
  | 'upgrade'
  | 'win'
  | 'achievement'
  | 'lose';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private vibrationEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  configure(opts: { soundEnabled: boolean; musicEnabled: boolean; vibrationEnabled: boolean }): void {
    this.soundEnabled = opts.soundEnabled;
    this.vibrationEnabled = opts.vibrationEnabled;
    const prevMusic = this.musicEnabled;
    this.musicEnabled = opts.musicEnabled;
    if (this.musicEnabled && !prevMusic) {
      this.startMusicLoop();
    } else if (!this.musicEnabled && prevMusic) {
      this.stopMusicLoop();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  play(sound: SoundName): void {
    if (this.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      if (sound === 'capture' || sound === 'snake' || sound === 'lose') navigator.vibrate(40);
      else if (sound === 'lineClear' || sound === 'win' || sound === 'achievement') navigator.vibrate([25, 40, 25]);
      else if (sound === 'blockPlace' || sound === 'dice') navigator.vibrate(14);
    }
    if (!this.soundEnabled) return;

    switch (sound) {
      case 'click':
        this.tone(540, 0.055, 'triangle', 0.05, 0, 420);
        break;
      case 'dice':
        for (let i = 0; i < 4; i++) {
          this.tone(240 + Math.random() * 180, 0.045, 'square', 0.025, i * 0.055);
        }
        break;
      case 'step':
        this.tone(420, 0.06, 'sine', 0.055, 0, 560);
        break;
      case 'capture':
        this.tone(360, 0.09, 'sawtooth', 0.06, 0, 150);
        this.tone(620, 0.14, 'triangle', 0.07, 0.06, 860);
        break;
      case 'ladder':
        [392, 494, 587, 784].forEach((f, idx) => this.tone(f, 0.11, 'triangle', 0.065, idx * 0.07));
        break;
      case 'snake':
        this.tone(520, 0.34, 'sawtooth', 0.05, 0, 140);
        break;
      case 'blockPlace':
        this.tone(220, 0.07, 'triangle', 0.08, 0, 150);
        break;
      case 'lineClear':
        [523, 659, 784, 1046].forEach((f, idx) => this.tone(f, 0.14, 'sine', 0.075, idx * 0.05));
        break;
      case 'coin':
        this.tone(988, 0.08, 'sine', 0.065);
        this.tone(1319, 0.16, 'sine', 0.065, 0.065);
        break;
      case 'upgrade':
        [440, 554, 659, 880].forEach((f, idx) => this.tone(f, 0.12, 'triangle', 0.06, idx * 0.055));
        break;
      case 'achievement':
        [523, 659, 784, 988, 1046].forEach((f, idx) => this.tone(f, 0.2, 'triangle', 0.07, idx * 0.08));
        break;
      case 'win':
        [523, 659, 784, 1046, 784, 1046].forEach((f, idx) => this.tone(f, 0.22, 'triangle', 0.08, idx * 0.11));
        break;
      case 'lose':
        [392, 349, 311, 261].forEach((f, idx) => this.tone(f, 0.2, 'sine', 0.06, idx * 0.14));
        break;
    }
  }

  private startMusicLoop(): void {
    this.stopMusicLoop();
    const chords = [
      [261.6, 329.6, 392.0],
      [220.0, 261.6, 329.6],
      [174.6, 220.0, 261.6],
      [196.0, 246.9, 293.7],
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const chord = chords[this.musicStep % chords.length];
      chord.forEach((f) => this.tone(f, 1.5, 'sine', 0.014));
      this.musicStep += 1;
    }, 1800);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new AudioEngine();
