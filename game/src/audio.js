// Every sound is synthesised with Web Audio (no sound files): a tumbler click, a chime when a row
// lights, a low thud when one goes dark, a fanfare for an open vault and the alarm's tick.

let context = null;
let muted = false;

function ctx() {
  if (context === null) {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return null;
    context = new Audio();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

/** One enveloped oscillator note: `type` wave at `freq` Hz, starting `delay` s from now. */
function note(freq, length, { type = 'sine', gain = 0.15, delay = 0, slide = 0 } = {}) {
  const audio = muted ? null : ctx();
  if (audio === null) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slide) osc.frequency.exponentialRampToValueAtTime(freq * slide, start + length);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export const sound = {
  click() { note(1800, 0.03, { type: 'square', gain: 0.05 }); note(600, 0.05, { type: 'triangle', gain: 0.08, delay: 0.01 }); },
  lit() { note(660, 0.18, { gain: 0.12 }); note(990, 0.25, { gain: 0.1, delay: 0.07 }); },
  dark() { note(180, 0.2, { type: 'triangle', gain: 0.12, slide: 0.6 }); },
  open() { [523, 659, 784, 1047].forEach((f, i) => note(f, 0.35, { type: 'triangle', gain: 0.14, delay: i * 0.09 })); },
  hint() { note(300, 0.12, { gain: 0.12 }); note(300, 0.12, { gain: 0.12, delay: 0.25 }); },
  tick() { note(1200, 0.05, { type: 'square', gain: 0.04 }); },
  busted() { [880, 660, 880, 660].forEach((f, i) => note(f, 0.18, { type: 'sawtooth', gain: 0.06, delay: i * 0.2 })); },
  deny() { note(140, 0.12, { type: 'square', gain: 0.05 }); },
};

/** Toggle every sound; returns true when now muted. */
export function toggleMute() {
  muted = !muted;
  return muted;
}
