// KELIR DUEL — tiny WebAudio gamelan synth. No audio files, no network.
// Gong swells, saron plucks, kendang thumps, all generated.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// Pelog-ish scale so random plucks still sound like gamelan.
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];

function tone(freq, dur, gain, type = "sine", slideTo = null) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch { /* audio is decoration, never break the game */ }
}

export const sfx = {
  pluck(step = 0) { tone(SCALE[Math.abs(step) % SCALE.length] * 2, 0.5, 0.08, "triangle"); },
  gong() {
    tone(98, 2.4, 0.22); tone(147, 2.0, 0.12); tone(196, 1.6, 0.08);
    tone(294, 1.1, 0.05);
  },
  thump() { tone(120, 0.22, 0.25, "sine", 55); },
  clash() { tone(1244, 0.28, 0.1, "square"); tone(1866, 0.2, 0.06, "square"); },
  hurt() { tone(220, 0.35, 0.16, "sawtooth", 110); },
  heal() { [0, 2, 4].forEach((s, i) => setTimeout(() => tone(SCALE[s] * 2, 0.6, 0.07, "triangle"), i * 90)); },
  draw() { tone(880, 0.12, 0.04, "triangle", 1320); },
  win() { [0, 2, 4, 7].forEach((s, i) => setTimeout(() => tone(SCALE[s] * 2, 0.9, 0.1, "triangle"), i * 140)); setTimeout(() => sfx.gong(), 560); },
  lose() { [4, 2, 0].forEach((s, i) => setTimeout(() => tone(SCALE[s], 0.9, 0.1, "triangle"), i * 220)); },
  click() { tone(660, 0.08, 0.05, "triangle"); },
};
