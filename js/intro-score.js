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
  const bars = [
    [45, 57, 60, 64, 71], [45, 52, 60, 64, 67],
    [38, 57, 60, 64, 65], [41, 57, 60, 64, 69],
    [40, 56, 59, 62, 65], [45, 57, 60, 64, 71],
    [45, 55, 59, 64, 67], [41, 57, 60, 64, 69],
    [41, 55, 60, 64, 72], [38, 57, 60, 64, 65],
    [40, 56, 59, 62, 68], [45, 57, 60, 64, 71],
    [45, 57, 60, 64, 69],
  ];

  bars.forEach(([bass, ...chord], index) => {
    const at = index * 4 * beat;
    tone(at + .02, pitch(bass), .72, .115, 'triangle', pitch(bass), .027);
    if (index === 10) return; // Leave space before “far too many open tabs.”
    if (index < 12) tone(at + 1.02, pitch(bass + 12), .43, .065);
    [0.27, .78, 1.34, 1.66].forEach((offset, step) => {
      const note = chord[step];
      const time = at + offset;
      tone(time, pitch(note), .5, .058, 'triangle');
      tone(time, pitch(note + 12), .17, .013);
    });
  });

  const effects = [
    [.18, 760, 260, .065, .11], [.27, 820, 300, .065, .09],
    [.36, 690, 275, .065, .11], [.45, 680, 280, .065, .09],
    [.54, 820, 280, .065, .11], [.63, 710, 240, .065, .08],
    [.81, 940, 180, .11, .09], [1.46, 540, 280, .055, .045],
    [3, 152, 62, .19, .16], [3.45, 490, 205, .09, .115],
    [6, 215, 60, .21, .22], [6.72, 475, 240, .075, .08],
    [8.15, 360, 550, .33, .09], [8.31, 554, 659, .4, .065],
    [11, 205, 102, .13, .16], [11.38, 246, 123, .13, .16],
    [11.76, 293, 147, .13, .16], [12.14, 370, 185, .13, .16],
    [14, 255, 88, .17, .13], [14.35, 430, 230, .095, .1],
    ...[.7, .83, .96, 1.09].map((offset, i) => [14 + offset, 600 + i * 80, 240, .14, .065]),
    [17.25, 328, 392, .36, .09], [17.8, 494, 587, .45, .076],
    ...Array.from({ length: 11 }, (_, i) => [20 + i * .065, 610 + i * 35, 270, .048, .065]),
    [20.8, 252, 97, .18, .16], [23, 400, 218, .19, .11],
    ...[.98, 1.16, 1.34].map((offset, i) => [23 + offset, 392 + i * 98, 180 + i * 55, .21, .13]),
    [26.35, 196, 76, .4, .13],
  ];
  effects.forEach(([at, start, end, length, level]) => {
    tone(at, start, length, level, start < 350 ? 'sine' : 'triangle', end, .006);
  });

  return track.startRendering();
}
