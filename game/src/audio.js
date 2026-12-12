// Tiny synthesized sound effects with WebAudio. No audio files.
let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator(); const amp = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type; osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(now); osc.stop(now + dur + 0.02);
}
export const sfx = {
  card() { tone(520, 0.09, 'triangle', 0.06, 760); },
  hit() { tone(160, 0.16, 'sawtooth', 0.09, 70); },
  block() { tone(300, 0.12, 'square', 0.05, 210); },
  burn() { tone(900, 0.22, 'sawtooth', 0.04, 300); },
  coin() { tone(1180, 0.09, 'sine', 0.06); setTimeout(() => tone(1560, 0.12, 'sine', 0.06), 70); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'triangle', 0.07), i * 140)); },
  click() { tone(700, 0.05, 'sine', 0.04); },
};
