/**
 * Procedural Web Audio API synthesizer for Save or Doom It.
 * Zero external audio files required — works 100% offline/free-tier.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = this.loadMuted();
  }

  loadMuted() {
    try {
      return localStorage.getItem('sodi_muted') === 'true';
    } catch {
      return false;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    try {
      localStorage.setItem('sodi_muted', String(this.muted));
    } catch {
      // ignore storage failure
    }
  }

  isMuted() {
    return this.muted;
  }

  unlock() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone({ type = 'sine', freq = 440, endFreq = null, duration = 0.2, gain = 0.14, delay = 0 }) {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise({ duration = 0.4, gain = 0.16, filterFreq = 600, endFilterFreq = 120, delay = 0 }) {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const now = ctx.currentTime + delay;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFilterFreq), now + duration);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  playFeed() {
    this.playTone({ type: 'triangle', freq: 523.25, endFreq: 783.99, duration: 0.14, gain: 0.14 });
    this.playTone({ type: 'sine', freq: 659.25, endFreq: 1046.5, duration: 0.22, gain: 0.12, delay: 0.1 });
  }

  playElixir() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone({
        type: 'sine',
        freq: n,
        duration: 0.45,
        gain: 0.09,
        delay: idx * 0.07,
      });
    });
  }

  playShield() {
    this.playTone({ type: 'triangle', freq: 260, endFreq: 740, duration: 0.35, gain: 0.13 });
    this.playTone({ type: 'sine', freq: 880, endFreq: 1174.66, duration: 0.3, gain: 0.09, delay: 0.15 });
  }

  playShieldBlock() {
    this.playTone({ type: 'square', freq: 680, endFreq: 220, duration: 0.16, gain: 0.09 });
    this.playTone({ type: 'sine', freq: 1200, endFreq: 520, duration: 0.28, gain: 0.11, delay: 0.03 });
  }

  playHat() {
    this.playTone({ type: 'triangle', freq: 440, duration: 0.12, gain: 0.12 });
    this.playTone({ type: 'triangle', freq: 554.37, duration: 0.12, gain: 0.12, delay: 0.09 });
    this.playTone({ type: 'triangle', freq: 659.25, duration: 0.24, gain: 0.14, delay: 0.18 });
  }

  playVolcano() {
    this.playNoise({ duration: 0.75, gain: 0.22, filterFreq: 950, endFilterFreq: 85 });
    this.playTone({ type: 'sawtooth', freq: 120, endFreq: 38, duration: 0.65, gain: 0.16 });
  }

  playPoison() {
    for (let i = 0; i < 4; i += 1) {
      this.playTone({
        type: 'sine',
        freq: 220 + i * 75,
        endFreq: 420 + i * 95,
        duration: 0.12,
        gain: 0.1,
        delay: i * 0.09,
      });
    }
    this.playNoise({ duration: 0.4, gain: 0.09, filterFreq: 1400, endFilterFreq: 400, delay: 0.05 });
  }

  playHeartbeat() {
    this.playTone({ type: 'sine', freq: 68, endFreq: 42, duration: 0.16, gain: 0.13 });
    this.playTone({ type: 'sine', freq: 58, endFreq: 38, duration: 0.18, gain: 0.1, delay: 0.2 });
  }

  playDeath() {
    this.playTone({ type: 'sawtooth', freq: 293.66, endFreq: 146.83, duration: 0.6, gain: 0.11 });
    this.playTone({ type: 'sawtooth', freq: 220, endFreq: 82.41, duration: 1.0, gain: 0.12, delay: 0.45 });
    this.playNoise({ duration: 0.9, gain: 0.12, filterFreq: 420, endFilterFreq: 60, delay: 0.35 });
  }

  playHatch() {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone({ type: 'triangle', freq: n, duration: 0.32, gain: 0.12, delay: idx * 0.09 });
    });
  }
}

export const soundEngine = new SoundEngine();
