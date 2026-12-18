// Tiny WebAudio synth: no audio files, every sound is generated.
// A soft forge-hammer thunk for plays, a bright chime for resonance,
// a low boom for hero hits and a little arpeggio for victory.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  const t0 = a.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
export const sfx = {
  select() { tone(660, 0.08, 'triangle', 0.06); },
  play() { tone(180, 0.16, 'square', 0.08, 0, 90); tone(880, 0.12, 'triangle', 0.07, 0.03); },
  resonance() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.1, i * 0.07)); },
  hit() { tone(140, 0.2, 'sawtooth', 0.1, 0, 60); },
  heroHit() { tone(90, 0.4, 'sawtooth', 0.16, 0, 40); tone(55, 0.5, 'sine', 0.18); },
  death() { tone(900, 0.3, 'triangle', 0.09, 0, 200); },
  turn() { tone(440, 0.1, 'triangle', 0.07); tone(587, 0.12, 'triangle', 0.07, 0.09); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, i * 0.13)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.12, i * 0.16)); },
};
