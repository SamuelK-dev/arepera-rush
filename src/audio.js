class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration, type = 'sine', gain = 0.12, delay = 0, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration = 0.12, gain = 0.06, highpass = 1400, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;

    const g = ctx.createGain();
    const now = ctx.currentTime + delay;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  playSizzle() {
    this.noise(0.18, 0.07, 1800);
    this.tone(180, 0.07, 'triangle', 0.08, 0, 110);
  }

  playArepaReady() {
    this.tone(660, 0.11, 'sine', 0.11, 0);
    this.tone(880, 0.16, 'sine', 0.12, 0.08);
  }

  playPop(pitchOffset = 0) {
    const base = 360 + pitchOffset * 32;
    this.tone(base, 0.08, 'triangle', 0.11, 0, base * 1.45);
  }

  playDrink() {
    this.noise(0.1, 0.05, 2500);
    this.tone(520, 0.09, 'sine', 0.09, 0, 740);
    this.tone(760, 0.08, 'sine', 0.07, 0.07, 940);
  }

  playServe(combo = 1) {
    const boost = Math.min(combo, 8) * 28;
    this.tone(523 + boost, 0.09, 'triangle', 0.12, 0);
    this.tone(659 + boost, 0.1, 'triangle', 0.12, 0.06);
    this.tone(784 + boost, 0.18, 'sine', 0.13, 0.12);
  }

  playTrash() {
    this.tone(200, 0.12, 'sawtooth', 0.07, 0, 95);
  }

  playBurn() {
    this.noise(0.24, 0.09, 900);
    this.tone(150, 0.22, 'sawtooth', 0.08, 0, 70);
  }

  playAngry() {
    this.tone(240, 0.14, 'sawtooth', 0.09, 0, 170);
    this.tone(175, 0.22, 'sawtooth', 0.09, 0.12, 110);
  }

  playBlackout() {
    this.tone(220, 0.14, 'sawtooth', 0.1, 0, 65);
    this.tone(140, 0.35, 'sawtooth', 0.11, 0.12, 38);
    this.noise(0.22, 0.07, 400, 0.05);
  }

  playPowerBack() {
    this.tone(280, 0.1, 'sine', 0.09, 0, 520);
    this.tone(520, 0.18, 'triangle', 0.11, 0.09, 780);
  }

  playBuy() {
    this.tone(587, 0.08, 'triangle', 0.11, 0);
    this.tone(880, 0.16, 'triangle', 0.12, 0.07);
  }

  playGameOver() {
    this.tone(523, 0.13, 'triangle', 0.11, 0);
    this.tone(440, 0.13, 'triangle', 0.11, 0.12);
    this.tone(392, 0.28, 'triangle', 0.12, 0.24);
  }

  playFry() {
    this.noise(0.26, 0.08, 2200);
    this.tone(260, 0.09, 'sine', 0.06, 0.03, 340);
  }

  playBusted() {
    this.tone(420, 0.09, 'square', 0.08, 0, 680);
    this.tone(680, 0.14, 'triangle', 0.1, 0.08, 920);
  }

  playUnlock() {
    this.tone(587, 0.08, 'sine', 0.1, 0);
    this.tone(784, 0.09, 'sine', 0.1, 0.07);
    this.tone(1046, 0.18, 'triangle', 0.12, 0.14);
  }

  playBaseball() {
    this.tone(392, 0.1, 'triangle', 0.11, 0);
    this.tone(523, 0.1, 'triangle', 0.11, 0.1);
    this.tone(659, 0.1, 'triangle', 0.11, 0.2);
    this.tone(784, 0.22, 'triangle', 0.12, 0.3);
  }
}

export const sound = new SoundEngine();
