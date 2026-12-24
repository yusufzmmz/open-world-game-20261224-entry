// OTTERFALL ATLAS — tiny WebAudio chimes and a soft valley breeze. No audio files.

let ctx = null, muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = "sine", gain = 0.08, when = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  step: () => tone(140 + Math.random() * 40, 0.07, "triangle", 0.015),
  splash: () => tone(320, 0.18, "sine", 0.04),
  bell: () => { tone(880, 0.7, "sine", 0.09); tone(1320, 0.5, "sine", 0.05, 0.05); },
  quest: () => { tone(523, 0.16); tone(659, 0.16, "sine", 0.08, 0.12); tone(784, 0.3, "sine", 0.09, 0.24); },
  stamp: () => tone(1046, 0.14, "triangle", 0.07),
  firefly: () => tone(1568, 0.2, "sine", 0.05),
  beacon: () => { tone(392, 0.4, "triangle", 0.09); tone(587, 0.5, "triangle", 0.08, 0.15); },
};
