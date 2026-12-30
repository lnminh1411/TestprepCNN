import { getSettings } from './store.js';

let ctx;
let out;

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    connect();
  }
  return ctx;
}
function connect() {
  out = ctx.createGain();
  out.gain.value = 0.35;
  out.connect(ctx.destination);
}

/** Cuts off everything that is still sounding. */
export function hush() {
  if (!ctx) return;
  out.disconnect();
  connect();
}

/** One note. `to` slides the pitch, `wobble` shakes it (Hz). */
function tone(freq, at, length, { type = 'sine', to = freq, vol = 0.5, wobble = 0 } = {}) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(out);
  if (wobble) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = wobble;
    depth.gain.value = freq * 0.25;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + length);
  }
  osc.start(t);
  osc.stop(t + length);
}

const notes = (list, step, length, options) => list.forEach((f, i) => tone(f, i * step, length, options));

/** Drum roll that gets louder, then a cymbal. */
function drums(length) {
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
  const hit = (at, ring, vol, type, freq) => {
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = noise;
    filter.type = type;
    filter.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    src.connect(filter).connect(gain).connect(out);
    src.start(t, Math.random() * 0.5, ring);
  };
  for (let at = 0; at < length - 0.05; at += 0.045) hit(at, 0.09, 0.15 + 0.65 * (at / length) ** 2, 'lowpass', 900);
  hit(length, 1.4, 0.6, 'highpass', 5000);
}

/** Own tune for the winner: a trumpet call, then eight bars over C G Am F. */
function victory() {
  const brass = { type: 'sawtooth', vol: 0.16 };
  [[523, 0, 0.14], [523, 0.16, 0.14], [523, 0.32, 0.14], [784, 0.48, 0.7]].forEach(([f, at, len]) => [f, f * 1.25, f / 2].forEach((n) => tone(n, at, len, brass)));
  const beat = 0.21, start = 1.3;
  const tune = [659, 784, 1047, 784, 988, 784, 587, 784, 1047, 880, 659, 880, 1047, 1175, 1319, 1047];
  const chords = [[262, 330, 392], [196, 247, 294], [220, 262, 330], [175, 220, 262]];
  for (let bar = 0; bar < 8; bar++) {
    const at = start + bar * 4 * beat, chord = chords[bar % 4];
    tone(chord[0] / 2, at, beat * 1.8, { type: 'triangle', vol: 0.5 });
    tone(chord[0] / 2, at + 2 * beat, beat * 1.8, { type: 'triangle', vol: 0.5 });
    [1, 3].forEach((n) => chord.forEach((f) => tone(f, at + n * beat, beat * 0.8, { type: 'square', vol: 0.05 })));
    for (let n = 0; n < 4; n++) tone(tune[(bar % 4) * 4 + n], at + n * beat, beat * 1.3, { type: 'triangle', vol: 0.4 });
  }
  const last = start + 32 * beat;
  [131, 523, 659, 784, 1047].forEach((f) => tone(f, last, 1.6, { type: 'triangle', vol: 0.3 }));
}

const memes = [
  () => tone(180, 0, 0.7, { type: 'triangle', to: 420, wobble: 14, vol: 0.7 }), // boing
  () => { // deep boom with an echo
    tone(150, 0, 0.6, { to: 42, vol: 1 });
    tone(90, 0, 0.12, { type: 'square', vol: 0.3 });
    tone(150, 0.28, 0.5, { to: 42, vol: 0.35 });
  },
  () => { // sad trombone
    notes([294, 277, 262], 0.24, 0.22, { type: 'sawtooth', vol: 0.25 });
    tone(247, 0.72, 0.7, { type: 'sawtooth', to: 225, wobble: 6, vol: 0.25 });
  },
  () => { // slide whistle, then a bonk
    tone(1300, 0, 0.55, { to: 260, vol: 0.35 });
    tone(130, 0.58, 0.2, { type: 'square', to: 70, vol: 0.35 });
  },
  () => [0, 0.17].forEach((at) => tone(520, at, 0.13, { type: 'sawtooth', to: 290, vol: 0.3 })), // quack quack
];

const sounds = {
  right: () => notes([659, 988], 0.09, 0.22, { type: 'triangle' }),
  wrong: () => notes([247, 185], 0.13, 0.22, { type: 'triangle', vol: 0.45 }),
  powerup: () => tone(330, 0, 0.32, { type: 'triangle', to: 1320 }),
  streak: () => notes([523, 659, 784, 1047], 0.07, 0.2, { type: 'triangle' }),
  meme: () => memes[Math.floor(Math.random() * memes.length)](),
  finish: () => {
    notes([523, 659, 784], 0.13, 0.25, { type: 'triangle' });
    [523, 784, 1047].forEach((f) => tone(f, 0.42, 0.8, { type: 'triangle', vol: 0.3 }));
  },
  drums: () => drums(2),
  drumsLong: () => drums(3),
  reveal: () => [392, 494, 587, 784].forEach((f) => tone(f, 0, 0.9, { type: 'sawtooth', vol: 0.16 })),
  victory,
  click: () => tone(700, 0, 0.05, { to: 500, vol: 0.25 }),
};

export async function play(name) {
  try {
    if (!getSettings().sound || !navigator.userActivation?.hasBeenActive) return;
    const asked = Date.now();
    await audio().resume();
    if (Date.now() - asked < 300) sounds[name]?.(); // a late sound is worse than none
  } catch { /* no audio on this device */ }
}

// iOS only starts audio inside a gesture, while play() is often called from a timer.
for (const event of ['pointerup', 'keydown']) {
  globalThis.addEventListener?.(event, () => {
    try {
      if (getSettings().sound && audio().state !== 'running') ctx.resume().catch(() => {});
    } catch { /* no audio on this device */ }
  });
}
