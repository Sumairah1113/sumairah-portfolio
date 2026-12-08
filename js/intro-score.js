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
  mix.connect(track.destination);

  function tone(at, pitch, length, level, type = 'sine', end = pitch, attack = .012) {
    const oscillator = track.createOscillator();
    const envelope = track.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(pitch, at);
    oscillator.frequency.exponentialRampToValueAtTime(end, at + length);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level, at + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
    oscillator.connect(envelope).connect(mix);
    oscillator.start(at);
    oscillator.stop(at + length);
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
    for (const [offset, start, end, length, level] of cues) {
      tone(at + offset, start, length, level, start < 350 ? 'sine' : 'triangle', end, .006);
    }
  }

  return track.startRendering();
}
