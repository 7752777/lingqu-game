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

const scores = [
  [66, 6.8, [0, 7, 2, 0], 9], [60, 7.1, [0, 4, 7, 2]], [65, 6.6, [0, 2, 9, 7], 7],
  [62, 6.4, [0, 7, 4, 2], 4], [57, 6.9, [0, 2, 7, 0]], [60, 7.2, [0, 9, 7, 4], 2],
  [59, 7.0, [0, 4, 2, -3], 7], [55, 7.4, [0, 7, 2, 0]], [64, 6.2, [0, 9, 4, 7], 9],
  [62, 6.5, [0, 2, 7, 4], 7], [57, 7.4, [0, 4, 9, 2], 4], [65, 7.3, [0, 7, 12, 4], 7],
];
const sceneScores = {
  home: [60, 8.6, [0, 7, 4, 2], 7],
  opening: [60, 8.6, [0, 7, 4, 2], 12],
  map: [62, 8.1, [0, 2, 7, 0]],
  gallery: [65, 9.3, [0, 7, 9, 4]],
  learning: [65, 10.2, [0, 4, 7, 0], 7],
  ending: [65, 8.6, [0, 7, 12, 0], 12],
};
export const scoreFor = (scene) => (Number.isInteger(scene) ? scores[scene]
  : Object.hasOwn(sceneScores, scene) ? sceneScores[scene] : undefined) ?? sceneScores.home;
export const fluteOffset = (scene, interval) => scene === 'opening' ? 2.25 : 4.1 * interval / 7;
const instruments = [
  [new URL('./artwork/qin-c.mp3', import.meta.url), 65.4],
  [new URL('./artwork/qin-hi.mp3', import.meta.url), 196.25],
  [new URL('./artwork/xiao.mp3', import.meta.url), 536],
];
const effects = {
  turn: [[67, 0, .08, .16]],
  gate: [[48, 0, .11, .26], [55, .065, .06, .28]],
  connect: [[60, 0, .08, .48], [69, .15, .055, .5]],
  arrival: [[57, 0, .095, .64], [65, .14, .06, .78]],
  win: [[62, 0, .09, .86], [69, .16, .075, 1], [74, .38, .06, 1.3]],
};

export function createSound() {
  let context, master, voice, music, pulse, sleep, playing, audible, phrase = 0, scene = 'home';
  const samples = [];
  const notesPlaying = new Set();
  const scorePlaying = new Set();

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
    music = context.createGain();
    music.connect(voice);
    instruments.forEach(([url], index) => {
      void fetch(url).then((res) => {
        if (!res.ok) throw new Error(res.status);
        return res.arrayBuffer();
      }).then((data) => context.decodeAudioData(data))
        .then((buffer) => { samples[index] = buffer; }).catch(() => {});
    });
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

  function pluck(midi, offset, strength, decay, bright = false, output = voice, sources = notesPlaying) {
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
      partial.connect(envelope).connect(output);
      partial.start(time);
      partial.stop(release + .02);
      sources.add(partial);
      partial.onended = () => sources.delete(partial);
    });
  }

  function sample(index, midi, offset, gain) {
    if (!samples[index]) return false;
    const player = context.createBufferSource();
    const envelope = context.createGain();
    player.buffer = samples[index];
    player.playbackRate.value = (440 * 2 ** ((midi - 69) / 12)) / instruments[index][1];
    envelope.gain.value = gain;
    player.connect(envelope).connect(music);
    player.start(context.currentTime + .055 + offset);
    scorePlaying.add(player);
    player.onended = () => scorePlaying.delete(player);
    return true;
  }

  function melody() {
    const [tonic, interval, shape, flute] = scoreFor(scene);
    const answering = phrase++ % 2;
    shape.forEach((step, i) => {
      const instrument = i === 2 ? 1 : 0;
      const note = tonic - (instrument ? 12 : 24) + (answering && i === 3 ? 0 : step);
      const calm = typeof scene === 'string' || [6, 8, 10].includes(scene);
      const offset = (calm ? [0, 1.55, 2.8, 4.05] : [0, .9, 2.24, 3.64])[i] * interval / 7;
      if (!sample(instrument, note, offset, [.82, .54, .49, .61][i])) {
        pluck(note, offset, .09, 1.2, false, music, scorePlaying);
      }
    });
    if (flute !== undefined) sample(2, tonic + (answering ? 0 : flute), fluteOffset(scene, interval), .21);
  }

  function startScore() {
    melody();
    pulse = setInterval(melody, scoreFor(scene)[1] * 1000);
  }

  function cue(type) {
    if (!audible || !context || document.hidden) return;
    const [tonic] = scoreFor(scene);
    const notes = type === 'voyage' ? [[0, 0], [7, .28], [12, .64]] : [[0, 0], [7, .26]];
    for (const [step, offset] of notes) pluck(tonic + step, offset, .033, .95);
  }

  function setScene(next = 'home') {
    if (next === scene) return;
    scene = next;
    phrase = 0;
    if (!playing) return;
    clearInterval(pulse);
    for (const source of scorePlaying) source.stop(context.currentTime + .12);
    cue('transition');
    startScore();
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
      startScore();
    } else if (!next && playing) {
      playing = false;
      clearInterval(pulse);
      for (const partial of notesPlaying) partial.stop(context.currentTime + .18);
      for (const source of scorePlaying) source.stop(context.currentTime + .18);
    }
    if (!next && context.state === 'running') sleep = setTimeout(() => void context.suspend().catch(() => {}), 240);
  }

  return { sync, setScene, cue, play(type) {
    if (!audible || !context || document.hidden) return;
    for (const note of effects[type] || []) pluck(...note, type === 'turn' || type === 'gate');
  } };
}
