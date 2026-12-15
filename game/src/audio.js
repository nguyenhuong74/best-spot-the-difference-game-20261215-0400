// Tiny Web Audio synth: every sound is made from oscillators, no audio files.
let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) tone(660, 0, 0.12, 'triangle', 0.1);
}
export function soundEnabled() { return enabled; }

// A bright two-note chime that climbs with each find in a row.
export function playFound(streak) {
  const base = 523 * Math.pow(2, Math.min(streak, 6) / 12);
  tone(base, 0, 0.22, 'triangle', 0.18);
  tone(base * 1.5, 0.09, 0.3, 'triangle', 0.16);
  tone(base * 2, 0.18, 0.34, 'sine', 0.1);
}
export function playWrong() {
  tone(196, 0, 0.24, 'square', 0.07, 147);
}
export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1, 1175);
  tone(1175, 0.14, 0.22, 'sine', 0.08);
}
export function playWin() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.16));
}
export function playClick() {
  tone(440, 0, 0.07, 'triangle', 0.06);
}
