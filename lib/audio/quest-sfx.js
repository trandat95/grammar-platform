/**
 * Milestone M11.1: Zero-Asset Web Audio API Micro-SFX Engine
 * Synthesizes subtle tactile feedback (tap, ascending combo ting, soft thud, completion fanfare).
 * SSR-safe, 0 KB audio assets, respects user mute toggle in localStorage.
 */

const MUTE_KEY = "gp_quest_sfx_muted_v1";

class QuestSfxEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    if (typeof window !== "undefined") {
      try {
        this.muted = window.localStorage.getItem(MUTE_KEY) === "1";
      } catch {}
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(next) {
    this.muted = Boolean(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(MUTE_KEY, this.muted ? "1" : "0");
      } catch {}
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  _ensureCtx() {
    if (this.muted || typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _beep({ freq = 440, endFreq = null, duration = 0.09, type = "sine", gain = 0.08, delay = 0 }) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {}
  }

  playTap() {
    this._beep({ freq: 520, endFreq: 620, duration: 0.045, type: "sine", gain: 0.045 });
  }

  playCorrect(combo = 1) {
    const step = Math.min(6, Math.max(0, Number(combo || 1) - 1));
    const base = 523.25 * Math.pow(1.06, step); // C5 ascending with combo
    this._beep({ freq: base, duration: 0.09, type: "triangle", gain: 0.08, delay: 0 });
    this._beep({ freq: base * 1.25, duration: 0.13, type: "triangle", gain: 0.09, delay: 0.07 });
  }

  playWrong() {
    this._beep({ freq: 210, endFreq: 155, duration: 0.16, type: "sine", gain: 0.08 });
  }

  playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._beep({ freq: n, duration: 0.16, type: "triangle", gain: 0.09, delay: idx * 0.085 });
    });
  }
}

export const questSfx = new QuestSfxEngine();
