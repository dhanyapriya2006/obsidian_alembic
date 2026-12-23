/* ============================================================================
   OBSIDIAN ALEMBIC — Procedural Web Audio API Sound Engine
   ============================================================================ */

window.OA = window.OA || {};

OA.Audio = {
  ctx: null,
  muted: false,
  noiseBuffer: null,

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this._createNoiseBuffer();
      } catch (err) {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  },

  _createNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },

  _tone(freqStart, freqEnd, duration, type = "sine", volume = 0.12, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  },

  _noise(duration, volume = 0.08, filterFreq = 1200, filterType = "bandpass", delay = 0) {
    if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== "running") return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, t0);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  },

  playJump() {
    this._tone(190, 440, 0.14, "triangle", 0.1);
  },

  playLand() {
    this._tone(130, 62, 0.09, "sine", 0.08);
    this._noise(0.06, 0.04, 420, "lowpass");
  },

  playPickBlock() {
    this._tone(360, 560, 0.09, "triangle", 0.09);
  },

  playDropBlock() {
    this._tone(240, 140, 0.09, "sine", 0.09);
  },

  playSpawnBlock(polarity) {
    if (polarity === "+") {
      this._tone(420, 680, 0.12, "triangle", 0.1);
    } else {
      this._tone(520, 340, 0.12, "sine", 0.1);
    }
  },

  playBridgeConnect() {
    this._tone(392, 523, 0.22, "triangle", 0.11, 0);
    this._tone(523, 784, 0.28, "sine", 0.1, 0.05);
    this._tone(784, 1046, 0.34, "sine", 0.08, 0.11);
  },

  playPolarityRepel() {
    this._tone(210, 95, 0.18, "sawtooth", 0.09, 0);
    this._tone(160, 82, 0.16, "square", 0.05, 0.06);
    this._noise(0.14, 0.08, 2200, "highpass");
  },

  playVaporCollect() {
    this._tone(520, 880, 0.16, "sine", 0.1, 0);
    this._tone(780, 1240, 0.2, "triangle", 0.08, 0.07);
  },

  playCryoCollect() {
    this._tone(700, 1180, 0.2, "sine", 0.09, 0);
    this._noise(0.18, 0.05, 2800, "bandpass", 0.02);
  },

  playVentSteam() {
    this._noise(0.42, 0.12, 1650, "bandpass", 0);
    this._tone(420, 180, 0.26, "sine", 0.07, 0.02);
  },

  playCondenseElixir() {
    const notes = [392, 494, 587, 784, 988];
    notes.forEach((n, idx) => {
      this._tone(n, n * 1.03, 0.32, idx % 2 === 0 ? "triangle" : "sine", 0.1, idx * 0.065);
    });
    this._noise(0.28, 0.05, 1900, "highpass", 0.12);
  },

  playGlassCrack() {
    this._tone(1100, 620, 0.07, "square", 0.05);
    this._noise(0.06, 0.06, 3600, "highpass");
  },

  playGlassShatter() {
    this._noise(0.26, 0.11, 3200, "highpass");
    this._tone(900, 260, 0.16, "triangle", 0.08);
    this._tone(1320, 500, 0.14, "sine", 0.06, 0.04);
  },

  playHurt() {
    this._tone(210, 72, 0.28, "sawtooth", 0.12);
    this._noise(0.22, 0.11, 700, "lowpass");
  },

  playHeatWarning() {
    this._tone(660, 520, 0.12, "triangle", 0.065);
  },

  playLevelComplete() {
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((n, i) => {
      this._tone(n, n, 0.45, "triangle", 0.1, i * 0.09);
    });
  },

  playVictory() {
    const fanfare = [392, 523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, i) => {
      this._tone(n, n * 1.01, 0.55, i === fanfare.length - 1 ? "triangle" : "sine", 0.11, i * 0.1);
    });
  },

  playGameOver() {
    const desc = [330, 277.18, 220, 164.81];
    desc.forEach((n, i) => {
      this._tone(n, n * 0.96, 0.36, "sawtooth", 0.075, i * 0.11);
    });
  }
};
