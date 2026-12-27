// Motor de audio 100% Web Audio API: SFX + Joropo Llanero dinámico (Arpa, Cuatro 3/4, Maracas y Bajo)

const NOTE_FREQ = {
  G2: 98.0, A2: 110.0, B2: 123.47, C3: 130.81, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0,
  A3: 220.0, B3: 246.94, C4: 261.63, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0,
  A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0,
};

// Progresión clásica de Joropo Llanero en 3/4 (16 compases: Sección A festiva + Sección B tipo coro "Alma Llanera")
const CHORD_PROGRESSION = [
  // Sección A (compases 1–8): I - I - V7 - V7 - V7 - V7 - I - I
  { bass: 'G2', bass5: 'D3', notes: ['G3', 'B3', 'D4', 'G4'], arp: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4'] },
  { bass: 'G2', bass5: 'B2', notes: ['G3', 'B3', 'D4', 'G4'], arp: ['B4', 'D5', 'G5', 'D5', 'B4', 'G4'] },
  { bass: 'D3', bass5: 'A2', notes: ['Fs3', 'A3', 'C4', 'D4'], arp: ['Fs4', 'A4', 'D5', 'Fs5', 'D5', 'A4'] },
  { bass: 'D3', bass5: 'Fs3', notes: ['Fs3', 'A3', 'C4', 'D4'], arp: ['A4', 'C5', 'D5', 'Fs5', 'C5', 'A4'] },
  { bass: 'D3', bass5: 'A2', notes: ['Fs3', 'A3', 'C4', 'D4'], arp: ['D4', 'Fs4', 'A4', 'C5', 'D5', 'C5'] },
  { bass: 'D3', bass5: 'A2', notes: ['Fs3', 'A3', 'C4', 'D4'], arp: ['A4', 'D5', 'Fs5', 'D5', 'C5', 'A4'] },
  { bass: 'G2', bass5: 'D3', notes: ['G3', 'B3', 'D4', 'G4'], arp: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4'] },
  { bass: 'G2', bass5: 'B2', notes: ['G3', 'B3', 'D4', 'F4'], arp: ['G4', 'B4', 'D5', 'F5', 'D5', 'B4'] }, // G7 prepara coro

  // Sección B (compases 9–16, coro luminoso): IV - IV - I - VI - II/V7 - V7 - I - I
  { bass: 'C3', bass5: 'G2', notes: ['G3', 'C4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'E5', 'C5', 'G4'] },
  { bass: 'C3', bass5: 'E3', notes: ['G3', 'C4', 'E4', 'G4'], arp: ['E5', 'G5', 'E5', 'C5', 'G4', 'E4'] },
  { bass: 'G2', bass5: 'D3', notes: ['G3', 'B3', 'D4', 'G4'], arp: ['B4', 'D5', 'G5', 'D5', 'B4', 'G4'] },
  { bass: 'E3', bass5: 'B2', notes: ['G3', 'B3', 'E4', 'G4'], arp: ['G4', 'B4', 'E5', 'G5', 'E5', 'B4'] },
  { bass: 'A2', bass5: 'E3', notes: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5', 'E5', 'C5'] },
  { bass: 'D3', bass5: 'A2', notes: ['Fs3', 'A3', 'C4', 'D4'], arp: ['Fs4', 'A4', 'C5', 'D5', 'Fs5', 'D5'] },
  { bass: 'G2', bass5: 'D3', notes: ['G3', 'B3', 'D4', 'G4'], arp: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4'] },
  { bass: 'G2', bass5: 'D3', notes: ['G3', 'B3', 'D4', 'G4'], arp: ['G5', 'D5', 'B4', 'G4', 'B4', 'D5'] },
];

// Melodía principal de Arpa Llanera en 3/4 (6 corcheas por compás × 16 compases = 96 pasos)
const MELODY_STEPS = [
  // Compás 1 (G): arranque alegre saltarino
  'D5', 'B4', 'G4', 'B4', 'D5', 'G5',
  // Compás 2 (G): eco arriba
  'G5', null, 'E5', 'D5', 'B4', 'G4',
  // Compás 3 (D7): respuesta brillante
  'A4', 'C5', 'D5', 'Fs5', 'E5', 'D5',
  // Compás 4 (D7)
  'C5', null, 'A4', 'Fs4', 'A4', 'C5',
  // Compás 5 (D7): fraseo llanero sincopado
  'D5', 'C5', 'A4', 'Fs4', 'A4', 'D5',
  // Compás 6 (D7)
  'Fs5', null, 'E5', 'D5', 'C5', 'A4',
  // Compás 7 (G): resolución festiva
  'B4', 'D5', 'G5', null, 'D5', 'B4',
  // Compás 8 (G7): subida hacia el coro
  'G4', 'B4', 'D5', 'E5', 'F5', 'D5',

  // Compás 9 (C): ¡Coro luminoso estilo joropo sabanero!
  'E5', null, 'G5', 'E5', 'C5', 'E5',
  // Compás 10 (C)
  'G5', 'A5', 'G5', 'E5', 'C5', null,
  // Compás 11 (G)
  'D5', null, 'G5', 'D5', 'B4', 'D5',
  // Compás 12 (Em)
  'E5', 'G5', 'E5', 'B4', 'G4', null,
  // Compás 13 (Am7): floreo ascendente
  'C5', 'E5', 'G5', 'E5', 'C5', 'A4',
  // Compás 14 (D7): tensión cadencial
  'D5', 'Fs5', 'A5', 'Fs5', 'D5', 'C5',
  // Compás 15 (G): cierre triunfal
  'B4', 'D5', 'G5', 'D5', 'B4', 'G4',
  // Compás 16 (G): respiro + llamada de regreso
  'G4', null, 'B4', 'D5', null, null,
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicMuted = false;
    this.musicVolume = 0.85; // 0..1
    this.sfxVolume = 0.85;   // 0..1

    // Buses dedicados + compresor maestro para sonar duro sin distorsionar
    this.masterComp = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.musicFilter = null;
    this.noiseBuffer = null;

    // Estado del secuenciador musical
    this.musicRunning = false;
    this.musicMood = 'menu'; // 'menu' | 'normal' | 'urgent' | 'blackout'
    this.schedulerId = null;
    this.nextStepTime = 0;
    this.currentStep = 0;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.updateSfxBusParams();
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(vol)));
    if (this.sfxVolume > 0 && this.muted) this.muted = false;
    this.updateSfxBusParams();
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, Number(vol)));
    if (this.musicVolume === 0) {
      this.musicMuted = true;
      this.stopMusic();
    } else {
      this.musicMuted = false;
      if (this.ctx && !this.musicRunning) this.startMusic();
    }
    this.updateMusicBusParams();
  }

  setMusicMuted(muted) {
    this.musicMuted = Boolean(muted);
    if (this.musicMuted) {
      this.stopMusic();
    } else if (this.ctx) {
      this.startMusic();
    }
    this.updateMusicBusParams();
  }

  ensureContext(forMusic = false) {
    if (!forMusic && (this.muted || this.sfxVolume <= 0)) return null;
    if (forMusic && (this.musicMuted || this.musicVolume <= 0)) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.ensureBuses();
    return this.ctx;
  }

  ensureBuses() {
    if (!this.ctx || this.musicBus) return;

    // Compresor suave en la salida maestra para volumen potente y limpio en celular
    this.masterComp = this.ctx.createDynamicsCompressor();
    this.masterComp.threshold.value = -10;
    this.masterComp.knee.value = 18;
    this.masterComp.ratio.value = 4;
    this.masterComp.attack.value = 0.004;
    this.masterComp.release.value = 0.14;
    this.masterComp.connect(this.ctx.destination);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 1.0;
    this.sfxBus.connect(this.masterComp);

    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 5000;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.45;

    this.musicFilter.connect(this.musicBus);
    this.musicBus.connect(this.masterComp);

    const len = Math.floor(this.ctx.sampleRate * 0.25);
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.updateMusicBusParams();
    this.updateSfxBusParams();
  }

  updateSfxBusParams() {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const gain = this.muted ? 0.0001 : Math.max(0.0001, this.sfxVolume * 1.25);
    this.sfxBus.gain.setTargetAtTime(gain, now, 0.04);
  }

  updateMusicBusParams() {
    if (!this.ctx || !this.musicBus || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    if (this.musicMuted || this.musicVolume <= 0) {
      this.musicBus.gain.setTargetAtTime(0.0001, now, 0.06);
      return;
    }
    // Base ~2.3x más presente y cálida que antes
    const moodBase =
      this.musicMood === 'menu'
        ? 0.44
        : this.musicMood === 'blackout'
          ? 0.36
          : this.musicMood === 'urgent'
            ? 0.62
            : 0.54;
    const targetGain = moodBase * this.musicVolume;
    const targetCutoff =
      this.musicMood === 'blackout' ? 760 : this.musicMood === 'menu' ? 3400 : 5600;

    this.musicBus.gain.setTargetAtTime(targetGain, now, 0.1);
    this.musicFilter.frequency.setTargetAtTime(targetCutoff, now, 0.12);
  }

  setMusicMood(mood) {
    if (this.musicMood === mood) return;
    this.musicMood = mood;
    this.updateMusicBusParams();
  }

  startMusic() {
    if (this.musicMuted) return;
    const ctx = this.ensureContext(true);
    if (!ctx) return;
    if (this.musicRunning) {
      this.updateMusicBusParams();
      return;
    }
    this.musicRunning = true;
    this.nextStepTime = ctx.currentTime + 0.08;
    this.schedulerId = setInterval(() => this.scheduleMusic(), 50);
    this.updateMusicBusParams();
  }

  stopMusic() {
    this.musicRunning = false;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  getStepDurationSec() {
    // Tempo alegre de joropo llanero en 3/4 (corcheas ágiles)
    const bpm =
      this.musicMood === 'menu'
        ? 144
        : this.musicMood === 'urgent'
          ? 182
          : this.musicMood === 'blackout'
            ? 148
            : 164;
    return 60 / bpm / 2;
  }

  scheduleMusic() {
    if (!this.musicRunning || this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
    const lookahead = 0.14;
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.playMusicStep(this.currentStep, this.nextStepTime);
      const dur = this.getStepDurationSec();
      this.nextStepTime += dur;
      this.currentStep = (this.currentStep + 1) % 96;
    }
  }

  playMusicStep(stepIdx, time) {
    // 6 corcheas por compás (3/4 + hemiolia 6/8 típica del joropo venezolano)
    const bar = Math.floor(stepIdx / 6);
    const beatStep = stepIdx % 6; // 0..5
    const chord = CHORD_PROGRESSION[bar];
    if (!chord) return;

    // 1. Maracas llaneras: corridito 6/8 con "escobillao" acentuado en 2 y 5
    const maracaGain = beatStep === 2 || beatStep === 5 ? 0.075 : beatStep === 0 || beatStep === 3 ? 0.042 : 0.025;
    this.playMaraca(time, maracaGain);

    // 2. Bajo llanero (hemiolia clásica: tónica en 0, quinta en 2 y 4!)
    if (beatStep === 0) {
      this.playBassNote(NOTE_FREQ[chord.bass], time, 0.24, 0.3);
    } else if (beatStep === 2) {
      this.playBassNote(NOTE_FREQ[chord.bass5], time, 0.18, 0.22);
    } else if (beatStep === 4) {
      this.playBassNote(NOTE_FREQ[chord.bass5], time, 0.19, 0.25);
    }

    // 3. Cuatro Llanero en 3/4: abajo(0) - arriba(1) - TRANCADO(2) - abajo(3) - arriba(4) - TRANCADO(5)
    if (beatStep === 0 || beatStep === 3) {
      this.playCuatroStrum(chord.notes, time, false, 0.095);
    } else if (beatStep === 1 || beatStep === 4) {
      this.playCuatroStrum(chord.notes, time, true, 0.068);
    } else {
      // El golpe seco "trancao" característico del joropo!
      this.playCuatroChasquido(time, 0.115);
    }

    // 4. Bordoneo / arpegio continuo del Arpa Llanera al fondo
    const arpNote = chord.arp[beatStep];
    if (arpNote && NOTE_FREQ[arpNote]) {
      this.playHarpPluck(NOTE_FREQ[arpNote], time, 0.28, 0.055);
    }

    // 5. Melodía principal brillante de Arpa Llanera
    const noteName = MELODY_STEPS[stepIdx];
    if (noteName && NOTE_FREQ[noteName]) {
      const leadGain = this.musicMood === 'menu' ? 0.11 : 0.155;
      this.playHarpPluck(NOTE_FREQ[noteName], time, 0.34, leadGain, true);
    }
  }

  playBassNote(freq, time, duration, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(g);
    g.connect(this.musicFilter);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  playCuatroStrum(noteNames, time, upward = false, gainVal = 0.08) {
    const ctx = this.ctx;
    const ordered = upward ? [...noteNames].reverse() : noteNames;
    ordered.forEach((n, i) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;
      const t = time + i * 0.011;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal * 0.55, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(g);
      g.connect(this.musicFilter);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  playCuatroChasquido(time, gainVal = 0.08) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2300;
    filter.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.048);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicFilter);
    src.start(time);
    src.stop(time + 0.055);
  }

  playMaraca(time, gainVal = 0.04) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6200;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicFilter);
    src.start(time);
    src.stop(time + 0.06);
  }

  playHarpPluck(freq, time, duration, gainVal, bright = false) {
    // Timbre perlado de Arpa Llanera: fundamental cálida + armónico de cuerda nylon con caída rápida de brillo
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const bodyFilter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    harm.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    harm.frequency.setValueAtTime(freq * 2, time);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(bright ? 0.35 : 0.18, time);
    harmGain.gain.exponentialRampToValueAtTime(0.01, time + duration * 0.65);

    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(bright ? 4600 : 2800, time);
    bodyFilter.frequency.exponentialRampToValueAtTime(950, time + duration);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(bodyFilter);
    harm.connect(harmGain);
    harmGain.connect(bodyFilter);
    bodyFilter.connect(g);
    g.connect(this.musicFilter);

    osc.start(time);
    harm.start(time);
    osc.stop(time + duration + 0.03);
    harm.stop(time + duration + 0.03);
  }

  // ==================== EFECTOS DE SONIDO (SFX) ====================
  tone(freq, duration, type = 'sine', gain = 0.12, delay = 0, endFreq = null) {
    const ctx = this.ensureContext(false);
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
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration = 0.12, gain = 0.06, highpass = 1400, delay = 0) {
    const ctx = this.ensureContext(false);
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
    g.connect(this.sfxBus);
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
