// Unexpected Company. Times are seconds on the same clock as the intro mix.
const preludeDuration = 6.25;
const preludeTiming = {
  eyePop: [.25, .40],
  gasp: 4.08,
  zoom: 5.10,
  // Short holds separate the four searches from the final silent return.
  gaze: [
    [.70, 0, 0], [1.00, -30, 4], [1.50, -30, 4],
    [1.80, 31, -3], [2.35, 31, -3], [2.57, -25, -5],
    [3.00, -25, -5], [3.25, 26, 3], [3.52, 26, 3], [3.80, 0, 0],
  ],
  blinks: [1.54, 3.07],
};

const preludeCues = [
  ...preludeTiming.eyePop.map((time, i) => ({ time, effect: 'pop', gain: .30 + i * .05 })),
  { time: .85, effect: 'search', variant: 0 },
  { time: preludeTiming.blinks[0] + .03, effect: 'blink' },
  { time: 1.65, effect: 'search', variant: 1 },
  { time: 2.44, effect: 'search', variant: 2 },
  { time: 3.08, effect: 'search', variant: 3 },
  { time: preludeTiming.blinks[1] + .05, effect: 'blink' },
  { time: preludeTiming.gasp, effect: 'gasp' },
  { time: preludeTiming.zoom, effect: 'zoom' },
];

const eyeOutlines = [
  'M280 126C229 123 199 155 199 211c0 58 28 93 75 95 53 2 86-39 87-93 0-54-31-85-81-87Z',
  'M525 125c-48-2-83 33-84 88-1 52 28 90 78 92 54 2 87-37 88-90 1-57-32-88-82-90Z',
];
const mouthOutline = 'M404 299c-43-2-72 32-70 79 2 43 29 68 69 70 41 2 72-30 72-75 0-44-28-76-71-74Z';
const eyeCenters = [280, 524];
const preludeMarkup = `<svg class="sr-doodle-camera" aria-hidden="true" focusable="false" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
  <defs>${eyeOutlines.map((path, i) => `<clipPath id="prelude-eye-${i}"><path d="${path}"/></clipPath>`).join('')}</defs>
  ${eyeOutlines.map((path, i) => `<g data-prelude-eye opacity="0">
    <ellipse data-prelude-pupil cx="${eyeCenters[i]}" cy="217" rx="18" ry="28" fill="#F8E6A0" clip-path="url(#prelude-eye-${i})"/>
    <path d="${path}" fill="none" stroke="#F8E6A0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`).join('')}
  <path class="sr-shock-mouth" d="${mouthOutline}" fill="#101D38" stroke="#F8E6A0" stroke-width="7" opacity="0"/>
  <path class="sr-shock-marks" d="M179 153l-22-15m31-7-14-21m440 33 25-15m-32-9 11-23" fill="none" stroke="#F8E6A0" stroke-width="5.5" stroke-linecap="round" opacity="0"/>
</svg>`;

function createPrelude(viewport) {
  const svg = viewport.querySelector('.sr-doodle-camera');
  const eyes = [...svg.querySelectorAll('[data-prelude-eye]')];
  const pupils = [...svg.querySelectorAll('[data-prelude-pupil]')];
  const mouth = svg.querySelector('.sr-shock-mouth');
  const marks = svg.querySelector('.sr-shock-marks');
  const bounds = mouth.getBBox();
  const mouthX = bounds.x + bounds.width / 2;
  const mouthY = bounds.y + bounds.height / 2;
  // Inset ellipse stays inside the irregular hand-drawn contour and stroke.
  const radiusX = bounds.width * .32;
  const radiusY = bounds.height * .32;
  const clamp = value => Math.min(1, Math.max(0, value));
  const ease = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  let width = 1;
  let height = 1;
  let lastFrame = 0;
  const measure = () => {
    const rect = svg.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
  };
  measure();
  const observer = new ResizeObserver(() => {
    measure();
    draw(lastFrame);
  });
  observer.observe(svg);

  function gazeAt(time) {
    const points = preludeTiming.gaze;
    const next = points.findIndex(point => point[0] > time);
    if (next < 1) return [0, 0];
    const [start, x, y] = points[next - 1];
    const [end, nextX, nextY] = points[next];
    const amount = ease((time - start) / (end - start));
    return [lerp(x, nextX, amount), lerp(y, nextY, amount)];
  }

  function draw(time) {
    lastFrame = time;
    const [lookX, lookY] = gazeAt(time);
    const shockAge = time - preludeTiming.gasp;
    const shock = ease(shockAge / .19);
    const overshoot = .07 * Math.sin(Math.PI * clamp((shockAge - .11) / .23));
    let blink = 0;
    for (const at of preludeTiming.blinks) {
      blink = Math.max(blink, Math.sin(Math.PI * clamp((time - at) / .15)));
    }
    eyes.forEach((eye, i) => {
      const age = time - preludeTiming.eyePop[i];
      const pop = ease(age / .27);
      const bounce = .065 * Math.sin(Math.PI * clamp((age - .12) / .27));
      const scaleX = .66 + .34 * pop + bounce;
      const scaleY = (.16 + .84 * pop + bounce) * (1 - .91 * blink) * (1 + .17 * shock + overshoot);
      const center = eyeCenters[i];
      eye.setAttribute('opacity', pop);
      eye.setAttribute('transform', `translate(${center} 215) scale(${scaleX} ${scaleY}) translate(${-center} -215)`);
      pupils[i].setAttribute('cx', center + lookX);
      pupils[i].setAttribute('cy', 217 + lookY);
    });
    mouth.setAttribute('opacity', shock);
    const mouthScale = Math.max(.02, .22 + .78 * shock + overshoot);
    mouth.setAttribute('transform', `translate(${mouthX} ${mouthY}) scale(${mouthScale}) translate(${-mouthX} ${-mouthY})`);
    marks.setAttribute('opacity', ease((shockAge - .045) / .13));

    const progress = clamp((time - preludeTiming.zoom) / (preludeDuration - preludeTiming.zoom));
    const base = Math.min(width / (width >= 680 ? 790 : 535), height / 445);
    const halfW = width / (2 * base);
    const halfH = height / (2 * base);
    const finalScale = 1.10 * Math.hypot(halfW / radiusX, halfH / radiusY);
    const zoom = lerp(1, finalScale, progress ** 2.45);
    const pan = 1 - (1 - progress) ** 2;
    const cx = lerp(402, mouthX, pan);
    const cy = lerp(254, mouthY, pan);
    svg.setAttribute('viewBox', `${cx - halfW / zoom} ${cy - halfH / zoom} ${2 * halfW / zoom} ${2 * halfH / zoom}`);
  }

  return { draw, close: () => observer.disconnect() };
}
