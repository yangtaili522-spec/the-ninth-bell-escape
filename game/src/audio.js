// Tiny synthesized sound: clicks, clunks, a bell. No audio files, no network.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.05, when = 0, freq = 900) {
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { noise(0.05, 0.04, 0, 2400); tone(660, 0.05, 'triangle', 0.03); },
  keypad() { tone(880, 0.07, 'square', 0.025); },
  denied() { tone(160, 0.18, 'sawtooth', 0.05, 0, 110); tone(120, 0.22, 'sawtooth', 0.04, 0.08, 90); },
  unlock() { noise(0.08, 0.07, 0, 700); tone(320, 0.12, 'triangle', 0.07, 0.05); tone(540, 0.16, 'triangle', 0.06, 0.14); },
  pickup() { tone(520, 0.09, 'triangle', 0.05); tone(780, 0.12, 'triangle', 0.05, 0.07); },
  dial() { noise(0.04, 0.06, 0, 1600); tone(240, 0.05, 'square', 0.03); },
  creak() { tone(90, 0.7, 'sawtooth', 0.035, 0, 55); noise(0.6, 0.03, 0, 400); },
  bell() {
    for (const [f, g] of [[523, 0.09], [784, 0.05], [1046, 0.035], [1318, 0.02]]) tone(f, 2.2, 'sine', g);
    tone(392, 1.6, 'sine', 0.05, 0.02);
  },
  drawer() { noise(0.25, 0.05, 0, 500); },
};
