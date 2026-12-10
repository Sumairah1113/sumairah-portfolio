(() => {
  const rocky = document.querySelector('.human-rocky');
  const layer = rocky.parentElement;
  const control = document.querySelector('.human-motion');
  const speech = rocky.querySelector('.rocky-speech');
  const creature = rocky.querySelector('.rocky-creature');
  const parts = Object.fromEntries([...rocky.querySelectorAll('[data-rig]')].map(node => [node.dataset.rig, node]));
  const digits = [...rocky.querySelectorAll('[data-pivot]')].map(node => [node, ...node.dataset.pivot.split(',').map(Number)]);
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const gait = 63;
  const stance = .73;
  const stride = gait * stance;
  const inset = 12;
  const burstTime = 600;
  const inspectionTime = 2000;
  const burstDistance = gait * 1.5;
  const legs = [
    { side: 'near', hip: [201, 269], knee: [124, 330], foot: [95, 419], bend: 1 },
    { side: 'far', hip: [311, 271], knee: [376, 320], foot: [404, 415], bend: -1 }
  ];
  const length = ([x, y], [a, b]) => Math.hypot(a - x, b - y);
  const angle = ([x, y], [a, b]) => Math.atan2(b - y, a - x) * 180 / Math.PI;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const ease = value => value * value * (3 - 2 * value);

  let x = inset;
  let edge = inset;
  let scale = 1;
  // Begin just after a foot plant so the third footfall ends the burst.
  let distance = gait * .015;
  let direction = 1;
  let burstWidth = 0;
  let strideScale = 1;
  let burstElapsed = 0;
  let pauseFor = 0;
  let interaction = 0;
  let curious = 0;
  let blend = 0;
  let frame;
  let previousTime;
  let paused = preference.matches;
  let speechTimer;

  function rotate(node, deg, x, y) {
    node.setAttribute('transform', `rotate(${deg} ${x} ${y})`);
  }

  function pivotSegment(node, start, end, from, to) {
    const rotation = angle(from, to) - angle(start, end);
    const ratio = length(from, to) / length(start, end);
    node.setAttribute('transform', `translate(${from}) rotate(${rotation}) scale(${ratio}) translate(${-start[0]},${-start[1]})`);
  }

  function poseLeg(leg, phase, sway, height, walkBlend) {
    const { side, hip, knee, foot, bend } = leg;
    const hipNow = [hip[0], hip[1]];
    const swing = clamp((phase - stance) / (1 - stance), 0, 1);
    const lead = phase < stance ? stride / 2 - gait * phase : stride * (ease(swing) - .5);
    const tuck = side === 'near' ? 12 : -12;
    const lift = Math.sin(Math.PI * swing) ** 2 * 12 * walkBlend;
    const footNow = [foot[0] + tuck + lead * strideScale - sway, foot[1] - height - lift];
    const upper = length(hip, knee);
    const lower = length(knee, foot);
    const separation = length(hipNow, footNow);
    const axis = Math.atan2(footNow[1] - hipNow[1], footNow[0] - hipNow[0]);
    const joint = Math.acos(clamp((upper ** 2 + separation ** 2 - lower ** 2) / (2 * upper * separation), -1, 1));
    const kneeNow = [hipNow[0] + upper * Math.cos(axis + joint * bend), hipNow[1] + upper * Math.sin(axis + joint * bend)];
    pivotSegment(parts[`${side}-thigh`], hip, knee, hipNow, kneeNow);
    pivotSegment(parts[`${side}-shin`], knee, foot, kneeNow, footNow);
    parts[`${side}-knee`].setAttribute('transform', `translate(${kneeNow[0] - knee[0]},${kneeNow[1] - knee[1]})`);
    parts[`${side}-foot`].setAttribute('transform', `translate(${footNow[0] - foot[0]},${footNow[1] - foot[1]}) rotate(${-Math.sin(swing * Math.PI * 2) * 4 * walkBlend} ${foot})`);
  }

  function render() {
    rocky.style.setProperty('--rocky-x', `${x}px`);
    rocky.style.setProperty('--rocky-facing', direction);

    const phase = paused ? .015 : distance / gait % 1;
    const walkBlend = paused ? 0 : blend;
    const weight = Math.sin(phase * Math.PI * 2) * walkBlend;
    const sway = weight * 3.2;
    const height = 9 + Math.cos(phase * Math.PI * 4) * 1.3 * walkBlend;
    creature.setAttribute('transform', `translate(${sway},${height})`);
    for (const [index, leg] of legs.entries()) poseLeg(leg, (phase + index * .5) % 1, sway, height, walkBlend);

    const inspectionPhase = !paused && pauseFor > 0 ? 1 - pauseFor / inspectionTime : 0;
    const inspection = Math.sin(Math.PI * inspectionPhase) ** 2;
    const atEdge = direction > 0 ? x >= edge - .001 : x <= inset + .001;
    const turnCue = atEdge ? ease(clamp((inspectionPhase - .74) / .26, 0, 1)) : 0;
    const hover = curious > 0 ? Math.sin(Math.PI * curious / 800) ** 2 : 0;
    const bump = interaction ? Math.sin(Math.PI * interaction / 990) ** 2 : 0;
    rotate(parts.torso, weight * 1.1 - inspection * 2.2 - hover - turnCue * 2.5, 270, 216);
    rotate(parts['near-arm'], -23 + weight * 1.45 - bump * 10, 196, 195);
    rotate(parts['near-elbow'], 48 - weight * 2.1 - inspection * 4 - bump * 15, 99, 242);
    rotate(parts['near-wrist'], 19 - inspection * 4 - bump * 7, 66, 137);
    rotate(parts['far-arm'], 22 - weight * 1.35, 319, 197);
    rotate(parts['far-elbow'], -47 + weight * 1.8 + inspection * 5, 396, 232);
    rotate(parts['far-wrist'], -22 + inspection * 4, 429, 120);
    for (const [index, [node, px, py]] of digits.entries()) {
      const fingerSide = index % 3 - 1;
      const fingerPulse = Math.sin(Math.PI * clamp(inspectionPhase * 1.65 - index * .09, 0, 1)) ** 2;
      const articulate = inspection * fingerPulse * (index % 3 === 1 ? 2 : 6) + hover * 2;
      const curl = index >= 3 ? bump * (index === 4 ? 20 : 27) : 0;
      rotate(node, (7 + articulate + curl) * -fingerSide + (index % 3 === 1 ? articulate + curl : 0), px, py);
    }
  }

  function measure() {
    scale = rocky.offsetWidth / 506;
    edge = Math.max(inset, layer.clientWidth - rocky.offsetWidth - inset);
    x = Math.min(x, edge);
    burstWidth = 0;
    render();
  }

  function beginBurst() {
    if (direction > 0 ? x >= edge - .001 : x <= inset + .001) direction *= -1;
    const remaining = Math.abs((direction > 0 ? edge : inset) - x);
    // Divide the remaining route into equal bursts so the last one lands at the edge.
    const bursts = Math.max(1, Math.round(remaining / (burstDistance * scale)));
    burstWidth = remaining / (bursts - ease(burstElapsed / burstTime));
    strideScale = burstWidth / (burstDistance * scale);
  }

  function advance(delta) {
    while (delta > 0 && edge > inset) {
      if (pauseFor > 0) {
        const elapsed = Math.min(delta, pauseFor);
        pauseFor -= elapsed;
        delta -= elapsed;
      } else {
        if (!burstWidth) beginBurst();
        const elapsed = Math.min(delta, burstTime - burstElapsed);
        const before = burstElapsed / burstTime;
        burstElapsed += elapsed;
        const after = burstElapsed / burstTime;
        const progress = ease(after) - ease(before);
        x = clamp(x + direction * burstWidth * progress, inset, edge);
        distance += burstDistance * progress;
        blend = Math.min(1, after * 8, (1 - after) * 8);
        delta -= elapsed;
        if (burstElapsed >= burstTime) {
          burstElapsed = 0;
          burstWidth = 0;
          pauseFor = inspectionTime;
        }
      }
    }
  }

  function tick(time) {
    const delta = previousTime === undefined ? 0 : time - previousTime;
    previousTime = time;
    const available = Math.max(0, delta - interaction);
    interaction = Math.max(0, interaction - delta);
    curious = Math.max(0, curious - delta);
    if (!rocky.matches(':focus-visible')) advance(available);
    render();
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    document.body.toggleAttribute('data-motion-paused', paused);
    control.setAttribute('aria-pressed', String(paused));
    control.textContent = paused ? 'Resume motion' : 'Pause motion';
    cancelAnimationFrame(frame);
    previousTime = undefined;
    if (paused) {
      curious = 0;
      interaction = 0;
    }
    render();
    if (!paused && !document.hidden && !document.documentElement.hasAttribute('data-portfolio-suspended')) frame = requestAnimationFrame(tick);
  }

  control.hidden = false;
  control.addEventListener('click', () => { paused = !paused; syncMotion(); });
  preference.addEventListener('change', event => { paused = event.matches; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('portfolio:visibility', syncMotion);
  window.addEventListener('resize', measure);
  rocky.addEventListener('pointerenter', () => { curious = 800; });
  rocky.addEventListener('click', () => {
    interaction = 990;
    speech.hidden = false;
    const offset = x < 45 ? '-35%' : x > edge - 45 ? '-65%' : '-50%';
    rocky.style.setProperty('--speech-offset', offset);
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => { speech.hidden = true; }, 1350);
  });
  measure();
  syncMotion();
})();
