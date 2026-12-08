// Original score and effects. Render locally so there is no audio download,
// and use a single buffer so a late autoplay unlock can seek to the film time.
async function renderIntroScore(duration) {
  const OfflineEngine = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const sampleRate = 22050;
  const track = new OfflineEngine(1, Math.ceil(duration * sampleRate), sampleRate);
  const mix = track.createGain();
  mix.gain.setValueAtTime(.76, 0);
  mix.gain.setValueAtTime(.76, duration - .44);
  mix.gain.linearRampToValueAtTime(0, duration);
  const limiter = track.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 12;
  limiter.ratio.value = 7;
  limiter.attack.value = .002;
  limiter.release.value = .10;
  mix.connect(limiter).connect(track.destination);
  const music = track.createGain();
  const backingLevel = .16;
  music.gain.value = backingLevel;
  music.connect(mix);

  // Reusable original noise source for physical textures. A seeded sequence
  // makes the render repeatable without fetching samples or using system audio.
  const noise = track.createBuffer(1, sampleRate * 3, sampleRate);
  const samples = noise.getChannelData(0);
  let seed = 1427;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 2147483648 - 1;
  }

  function tone(at, pitch, length, level, type = 'sine', end = pitch, attack = .012, bus = music) {
    const oscillator = track.createOscillator();
    const envelope = track.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(pitch, at);
    oscillator.frequency.exponentialRampToValueAtTime(end, at + length);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level, at + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    oscillator.connect(envelope).connect(bus);
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  function texture(at, length, level, shape, start, end = start, attack = .003, grain = 0, bus = mix) {
    const source = track.createBufferSource();
    const filter = track.createBiquadFilter();
    const envelope = track.createGain();
    source.buffer = noise;
    filter.type = shape;
    filter.Q.value = shape === 'bandpass' ? .8 : .65;
    filter.frequency.setValueAtTime(start, at);
    filter.frequency.exponentialRampToValueAtTime(end, at + length);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.linearRampToValueAtTime(level, at + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    source.connect(filter).connect(envelope).connect(bus);
    source.start(at, (grain * .073) % 2, length);
  }

  let gasp;
  try {
    const response = await fetch('assets/audio/female-gasp-nicklas3799.mp3');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    gasp = await track.decodeAudioData(await response.arrayBuffer());
  } catch (error) {
    console.warn('The recorded prelude gasp could not be loaded.', error);
  }
  let gaspPeak = 0;
  if (gasp) {
    for (let i = 0; i < gasp.numberOfChannels; i++) {
      for (const value of gasp.getChannelData(i)) gaspPeak = Math.max(gaspPeak, Math.abs(value));
    }
  }

  function renderEffect(at, { effect, gain = 1, variant: choice }, variant) {
    const g = gain;
    const shade = 1 + ((variant % 7) - 3) * .045;
    const air = (dt, len, level, shape, start, end = start, attack = .003) =>
      texture(at + dt, len, level * g, shape, start * shade, end * shade, attack, variant);
    const hit = (dt, start, end, len, level, shape = 'sine') =>
      tone(at + dt, start * shade, len, level * g, shape, end * shade, .004, mix);

    switch (effect) {
      case 'search': {
        const plucks = [
          [329, 294, .14], [392, 440, .15], [311, 247, .10], [370, 494, .14],
        ];
        const [first, second, length] = plucks[choice];
        hit(0, first, first, length, .149, 'triangle');
        hit(.064, second, second, length, .097, 'triangle');
        air(0, .04, .078, 'bandpass', 2400, 850);
        break;
      }
      case 'blink':
        air(0, .060, .11, 'bandpass', 2100, 790, .008);
        break;
      case 'gasp':
        if (gaspPeak) {
          const breath = track.createBufferSource();
          const level = track.createGain();
          breath.buffer = gasp;
          level.gain.value = .76 / gaspPeak;
          breath.connect(level).connect(mix);
          breath.start(at);
        }
        break;
      case 'zoom':
        air(0, 1.10, .37, 'bandpass', 490, 4800, .78);
        air(.31, .80, .16, 'highpass', 850, 2800, .49);
        hit(.15, 92, 38, .88, .17);
        break;
      case 'key':
        air(0, .028, .37, 'highpass', 2050, 1350);
        air(.014, .021, .19, 'bandpass', 820, 560);
        break;
      case 'stomp':
        hit(0, 84, 33, .44, .69);
        hit(.006, 145, 56, .18, .21, 'triangle');
        air(0, .085, .48, 'lowpass', 1850, 255);
        air(.038, .27, .28, 'bandpass', 420, 155);
        music.gain.setTargetAtTime(backingLevel * .44, at, .012);
        music.gain.setTargetAtTime(backingLevel, at + .22, .09);
        break;
      case 'impact':
        hit(0, 109, 53, .19, .29);
        air(0, .085, .34, 'lowpass', 1540, 390);
        break;
      case 'pop':
        air(0, .031, .24, 'bandpass', 2250, 880);
        hit(.006, 420, 152, .069, .24, 'triangle');
        break;
      case 'swish':
        air(0, .125, .27, 'bandpass', 1250, 4800, .038);
        air(.025, .115, .12, 'highpass', 2600, 4350, .032);
        break;
      case 'pencil':
        air(0, .052, .18, 'bandpass', 2380, 1020, .01);
        air(.06, .061, .14, 'bandpass', 3100, 1200, .016);
        air(.126, .072, .13, 'highpass', 2700, 1760, .022);
        break;
      case 'paper':
        air(0, .135, .28, 'bandpass', 1270, 3600, .034);
        air(.09, .061, .22, 'highpass', 2400, 980);
        break;
      case 'tab':
        air(0, .027, .33, 'highpass', 3350, 1620);
        air(.015, .036, .19, 'bandpass', 1150, 530);
        break;
      case 'notify':
        air(0, .03, .28, 'highpass', 2100, 1160);
        hit(.016, 522, 498, .13, .15, 'triangle');
        hit(.066, 784, 761, .17, .085, 'triangle');
        break;
      case 'folder':
        hit(0, 190, 70, .13, .20);
        air(0, .072, .22, 'lowpass', 1450, 365);
        air(.055, .11, .11, 'bandpass', 1700, 810);
        break;
      case 'click':
        air(0, .024, .29, 'bandpass', 2600, 960);
        break;
    }
  }

  const pitch = note => 440 * 2 ** ((note - 69) / 12);
  const beat = .5;
  // Am9, Dm9, Fmaj7, E7, then a return to Am. A sparse plucked
  // upper register leaves room for the type hits and the comedic rest.
  const harmony = [
    [45, 57, 60, 64, 71], [38, 57, 60, 64, 65],
    [41, 57, 60, 64, 69], [40, 56, 59, 62, 65],
  ];

  const sceneAt = name => scenes.find(scene => scene.name === name).at;
  for (let bar = 1; bar < Math.floor((duration - preludeDuration) / 2); bar++) {
    const beatTime = bar * 4 * beat;
    const at = preludeDuration + beatTime;
    const [bass, ...chord] = harmony[bar % harmony.length];
    const soft = at >= sceneAt('human') && at < sceneAt('tabs');
    const punchlineRest = [8, 16, 38].includes(beatTime);
    if (at < sceneAt('introvert') || punchlineRest) continue;
    tone(at + .02, pitch(bass), .66, soft ? .068 : .112, 'triangle', pitch(bass), .024);
    if (!soft) {
      const active = (at >= sceneAt('credentials') && at < sceneAt('human')) || at >= sceneAt('worlds');
      if (active) {
        texture(at + .52, .09, .095, 'bandpass', 2400, 850, .004, bar, music);
        texture(at + 1.52, .1, .10, 'bandpass', 2250, 940, .006, bar + 4, music);
        texture(at + .79, .035, .055, 'highpass', 6400, 4300, .003, bar, music);
      }
      tone(at + 1.02, pitch(bass + 12), .35, .059);
      tone(at + .52, 138, .13, .038, 'sine', 44, .004);
      tone(at + 1.52, 155, .14, .041, 'sine', 48, .004);
    }
    const offsets = soft ? [.27, 1.34] : [.27, .78, 1.34, 1.66];
    offsets.forEach((offset, step) => {
      const time = at + offset;
      const note = chord[step];
      tone(time, pitch(note), .47, .063, 'triangle');
      tone(time, pitch(note + 12), .19, .018);
      if (!soft) tone(time, 740 + step * 160, .045, .024, 'triangle', 185, .004);
    });
  }

  for (const { at, cues } of scenes) {
    if (at >= duration) break;
    cues.forEach((cue, i) => renderEffect(at + cue.time, cue, (at === 0 ? 0 : at - preludeDuration) + i));
  }

  return track.startRendering();
}
