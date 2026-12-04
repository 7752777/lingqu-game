export const soundKey = 'lingqu-audio-v2';

export function readSound(storage) {
  try {
    const saved = JSON.parse(storage.getItem(soundKey));
    if (typeof saved?.muted === 'boolean' && Number.isFinite(saved.volume)) {
      return { muted: saved.muted, volume: Math.max(0, Math.min(100, saved.volume)) };
    }
    return { muted: storage.getItem('lingqu-audio-v1') !== 'on', volume: 40 };
  } catch {
    return { muted: true, volume: 40 };
  }
}

const phrases = [[50, 57, 60, 57], [53, 62, 65, 60], [55, 57, 67, 62], [53, 60, 57, 50]];
const effects = {
  turn: [[67, 0, .08, .16]],
  gate: [[48, 0, .11, .26], [55, .065, .06, .28]],
  connect: [[60, 0, .08, .48], [69, .15, .055, .5]],
  arrival: [[57, 0, .095, .64], [65, .14, .06, .78]],
  win: [[62, 0, .09, .86], [69, .16, .075, 1], [74, .38, .06, 1.3]],
};

export function createSound() {
  let context, master, voice, pulse, sleep, playing, audible, phrase = 0;
  const notesPlaying = new Set();

  function noise(duration, envelope = () => 1) {
    const buffer = context.createBuffer(2, Math.ceil(context.sampleRate * duration), context.sampleRate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * envelope(i / samples.length);
    }
    return buffer;
  }

  function init() {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    const limiter = context.createDynamicsCompressor();
    master.connect(limiter).connect(context.destination);
    voice = context.createGain();
    voice.connect(master);
    const reverb = context.createConvolver();
    reverb.buffer = noise(2.4, (t) => (1 - t) ** 3.5);
    const reflection = context.createGain();
    reflection.gain.value = .26;
    voice.connect(reverb).connect(reflection).connect(master);

    const stream = context.createBufferSource();
    stream.buffer = noise(5);
    stream.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 530;
    filter.Q.value = .6;
    const water = context.createGain();
    water.gain.value = .037;
    stream.connect(filter).connect(water).connect(master);
    const swell = context.createOscillator();
    const depth = context.createGain();
    swell.frequency.value = .23;
    depth.gain.value = .012;
    swell.connect(depth).connect(water.gain);
    stream.start();
    swell.start();
  }

  function pluck(midi, offset, strength, decay, bright = false) {
    const frequency = 440 * 2 ** ((midi - 69) / 12);
    const time = context.currentTime + .025 + offset;
    [[1, 1], [2, .44], [3.01, bright ? .31 : .15], [4.02, .085]].forEach(([ratio, weight], index) => {
      const partial = context.createOscillator();
      const envelope = context.createGain();
      const release = time + decay / (1 + index * .62);
      partial.frequency.setValueAtTime(frequency * ratio * 1.004, time);
      partial.frequency.exponentialRampToValueAtTime(frequency * ratio, time + .075);
      envelope.gain.setValueAtTime(.0001, time);
      envelope.gain.exponentialRampToValueAtTime(strength * weight, time + .009);
      envelope.gain.exponentialRampToValueAtTime(.0001, release);
      partial.connect(envelope).connect(voice);
      partial.start(time);
      partial.stop(release + .02);
      notesPlaying.add(partial);
      partial.onended = () => notesPlaying.delete(partial);
    });
  }

  function melody() {
    const notes = phrases[phrase++ % phrases.length];
    notes.forEach((note, i) => pluck(note + (i === 2 && Math.random() > .6 ? 12 : 0),
      [0, .84, 1.96, 3.35][i], [.12, .09, .1, .08][i], i === 3 ? 1.65 : 1.2));
  }

  function sync({ muted, volume }, active) {
    audible = !muted && volume > 0;
    if (audible && active && !context) init();
    if (!context) return;
    clearTimeout(sleep);
    const next = audible && !document.hidden;
    if (next && (active || playing === false) && context.state !== 'running') void context.resume().catch(() => {});
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(next ? (volume / 100) ** 1.25 * .78 : 0, context.currentTime, .045);
    if (next && !playing && (active || playing === false || context.state === 'running')) {
      playing = true;
      melody();
      pulse = setInterval(melody, 6700);
    } else if (!next && playing) {
      playing = false;
      clearInterval(pulse);
      for (const partial of notesPlaying) partial.stop(context.currentTime + .18);
    }
    if (!next && context.state === 'running') sleep = setTimeout(() => void context.suspend().catch(() => {}), 240);
  }

  return { sync, play(type) {
    if (!audible || !context || document.hidden) return;
    for (const note of effects[type] || []) pluck(...note, type === 'turn' || type === 'gate');
  } };
}
