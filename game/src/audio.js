// Tiny WebAudio bleeps, synthesised so the game ships no sound files.
let context = null;

const NOTES = {
  select: [660, 0.05],
  deal: [440, 0.12],
  swap: [520, 0.09],
  'win-trick': [880, 0.16],
  'lose-trick': [220, 0.18],
  tie: [392, 0.1],
  win: [1046, 0.4],
  loss: [164, 0.45],
};

export function playTone(name) {
  try {
    context ??= new window.AudioContext();
    const [frequency, seconds] = NOTES[name] ?? NOTES.select;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + seconds);
  } catch {
    // Sound is garnish; a blocked AudioContext never stops the duel.
  }
}
