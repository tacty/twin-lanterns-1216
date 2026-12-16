// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure(); if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  const t0 = ac.currentTime + at;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

// Rising two-note chime; pitch climbs with the streak.
export function playFind(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.16);
  tone(base * 2, 0.18, 0.34, 'triangle', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.18, 'square', 0.07);
  tone(147, 0.1, 0.24, 'square', 0.07);
}

export function playHint() {
  tone(1180, 0, 0.16, 'sine', 0.12);
  tone(1180, 0.22, 0.16, 'sine', 0.12);
}

export function playTick() { tone(980, 0, 0.06, 'sine', 0.06); }

export function playFanfare() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
    tone(f, i * 0.13, 0.34, 'triangle', 0.16));
}

export function playTimeUp() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.34, 'sine', 0.14));
}
