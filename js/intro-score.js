// Original score and effects. Render locally so there is no audio download,
// and use a single buffer so a late autoplay unlock can seek to the film time.
function renderIntroScore(duration) {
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
  music.gain.value = .82;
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

  function texture(at, length, level, shape, start, end = start, attack = .003, grain = 0) {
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
    source.connect(filter).connect(envelope).connect(mix);
    source.start(at, (grain * .073) % 2, length);
  }

  function renderEffect(at, { effect, gain }, variant) {
    const g = gain;
    const shade = 1 + ((variant % 7) - 3) * .045;
    const air = (dt, len, level, shape, start, end = start, attack = .003) =>
      texture(at + dt, len, level * g, shape, start * shade, end * shade, attack, variant);
    const hit = (dt, start, end, len, level, shape = 'sine') =>
      tone(at + dt, start * shade, len, level * g, shape, end * shade, .004, mix);

    switch (effect) {
      case 'key':
        air(0, .028, .37, 'highpass', 2050, 1350);
        air(.014, .021, .19, 'bandpass', 820, 560);
        break;
      case 'stomp':
        hit(0, 84, 33, .44, .69);
        hit(.006, 145, 56, .18, .21, 'triangle');
        air(0, .085, .48, 'lowpass', 1850, 255);
        air(.038, .27, .28, 'bandpass', 420, 155);
        music.gain.setTargetAtTime(.42, at, .012);
        music.gain.setTargetAtTime(.82, at + .22, .09);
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

  for (let bar = 1; bar < Math.floor(duration / 2); bar++) {
    const at = bar * 4 * beat;
    const [bass, ...chord] = harmony[bar % harmony.length];
    const soft = at >= 42 && at < 48;
    const punchlineRest = [4, 16, 22, 52].includes(at);
    if (at < 5 || punchlineRest) continue;
    tone(at + .02, pitch(bass), .66, soft ? .068 : .112, 'triangle', pitch(bass), .024);
    if (!soft) {
      const active = (at >= 16 && at < 28) || (at >= 34 && at < 42) || at >= 54;
      if (active) {
        texture(at + .52, .09, .095, 'bandpass', 2400, 850, .004, bar);
        texture(at + 1.52, .1, .10, 'bandpass', 2250, 940, .006, bar + 4);
        texture(at + .79, .035, .055, 'highpass', 6400, 4300, .003, bar);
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
    cues.forEach((cue, i) => renderEffect(at + cue.time, cue, at + i));
  }

  return track.startRendering();
}
