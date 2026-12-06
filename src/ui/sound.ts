/** Tiny synthesised sound effects. No audio files, and silent if the browser refuses audio. */

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, length: number, volume: number, type: OscillatorType = 'sine') {
  const ac = context();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.02);
}

export type Sfx = 'tap' | 'correct' | 'combo' | 'notyet' | 'episode' | 'attack';

/** Call from a click or tap handler so browsers allow playback. */
export function play(sfx: Sfx) {
  switch (sfx) {
    case 'tap':
      tone(520, 0, 0.06, 0.05, 'triangle');
      break;
    case 'correct':
      tone(660, 0, 0.12, 0.09, 'triangle');
      tone(990, 0.08, 0.18, 0.09, 'triangle');
      break;
    case 'combo':
      tone(660, 0, 0.1, 0.09, 'triangle');
      tone(880, 0.07, 0.1, 0.09, 'triangle');
      tone(1320, 0.14, 0.24, 0.09, 'triangle');
      break;
    case 'notyet':
      // Soft and low. It should never feel like a buzzer.
      tone(300, 0, 0.16, 0.05, 'sine');
      break;
    case 'attack':
      // A rising charge, then a thump timed to the hit.
      [300, 420, 560, 760].forEach((f, i) => tone(f, i * 0.09, 0.12, 0.06, 'sawtooth'));
      tone(110, 0.85, 0.28, 0.14, 'square');
      tone(880, 0.85, 0.2, 0.06, 'triangle');
      break;
    case 'episode':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 0.09, 'triangle'));
      break;
  }
}

export function speak(text: string): boolean {
  try {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}

export const canSpeak = () => {
  try {
    return 'speechSynthesis' in window;
  } catch {
    return false;
  }
};
