// Tiny WebAudio synth: every sound is an oscillator blip made on the spot,
// no audio files. A mute toggle lives in the top bar.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click: () => tone(620, 0.06, 'triangle', 0.07),
  cardPlay: () => { tone(420, 0.1, 'triangle', 0.1, 760); },
  hit: () => { tone(180, 0.14, 'sawtooth', 0.13, 70); tone(90, 0.12, 'square', 0.08, 50); },
  block: () => tone(300, 0.1, 'square', 0.07, 240),
  hurt: () => tone(220, 0.18, 'sawtooth', 0.12, 110),
  gold: () => { tone(990, 0.08, 'sine', 0.09); tone(1320, 0.12, 'sine', 0.09, null, 0.07); },
  heal: () => { tone(523, 0.14, 'sine', 0.09); tone(784, 0.18, 'sine', 0.09, null, 0.1); },
  turn: () => tone(340, 0.09, 'triangle', 0.08, 460),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, null, i * 0.16)),
  boss: () => { tone(98, 0.6, 'sawtooth', 0.14, 65); tone(147, 0.6, 'sawtooth', 0.1, 98, 0.05); },
};

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
