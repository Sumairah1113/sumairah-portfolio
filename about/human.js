(() => {
  const rocky = document.querySelector('.human-rocky');
  const control = document.querySelector('.human-motion');
  const routes = [...document.querySelectorAll('[data-rocky-route]')];
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const resting = { x: 18, y: 38, angle: 0, facing: 1 };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  let route = routes[0];
  let pose = { ...resting };
  let start = pose;
  let destination = pose;
  let state = 'rest';
  let next = 0;
  let excursion = 0;
  let elapsed = 0;
  let duration = 500;
  let previousTime;
  let frame = 0;
  let paused = preference.matches;
  let bumpTimeout;
  let arriving;

  function render() {
    rocky.dataset.state = state;
    rocky.style.setProperty('--rocky-x', `${pose.x}px`);
    rocky.style.setProperty('--rocky-y', `${pose.y}px`);
    rocky.style.setProperty('--rocky-angle', `${pose.angle}deg`);
    rocky.style.setProperty('--rocky-facing', pose.facing);
  }

  function setState(name, time) {
    state = name;
    elapsed = 0;
    duration = time;
    render();
  }

  function walk() {
    const size = rocky.offsetWidth;
    const west = 18;
    const east = Math.max(west, route.clientWidth - size - 18);
    const floor = route.clientHeight - size - 10;
    const ceiling = 8;
    const hasProp = !!route.querySelector('.human-prop');
    const perimeter = [
      { x: west + (east - west) * .65, y: floor, angle: 0, facing: 1 },
      { x: east, y: floor, angle: 0, facing: 1, stop: hasProp ? 'peek' : 'inspect' },
      { x: east, y: ceiling, angle: -90, facing: 1 },
      { x: west + (east - west) * .28, y: ceiling, angle: -180, facing: 1, stop: 'inspect' },
      { x: west, y: ceiling, angle: -180, facing: 1 },
      { x: west, y: floor, angle: -270, facing: 1, stop: 'rest' }
    ];
    const shelf = [
      { x: west + (east - west) * .44, y: floor, angle: 0, facing: 1, stop: 'inspect' },
      { x: west + (east - west) * .13, y: floor, angle: 0, facing: -1, stop: 'rest' },
      { x: west + (east - west) * .78, y: floor, angle: 0, facing: 1 },
      { x: west, y: floor, angle: 0, facing: -1, stop: 'rest' }
    ];
    const steps = excursion % 3 === 1 ? shelf : perimeter;
    start = { ...pose };
    destination = steps[next++];
    if (next === steps.length) {
      next = 0;
      excursion++;
    }
    if (start.angle < -180 && destination.angle === 0) {
      start.angle += 360;
      pose.angle = start.angle;
    }
    if (destination.x < start.x && destination.angle === 0) destination.facing = -1;
    const distance = Math.hypot(destination.x - start.x, destination.y - start.y);
    setState('travel', clamp(distance * 11, 520, 4300));
  }

  function visibleRoute() {
    const height = window.innerHeight;
    const current = route.getBoundingClientRect();
    if (current.top >= 0 && current.bottom <= height) return route;

    let closest;
    let distance = Infinity;
    for (const candidate of routes) {
      const rect = candidate.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > height) continue;
      const offset = Math.abs((rect.top + rect.bottom) / 2 - height / 2);
      if (offset < distance) {
        closest = candidate;
        distance = offset;
      }
    }
    return closest;
  }

  function moveTo(candidate) {
    route = candidate;
    route.append(rocky);
    pose = { ...resting, y: route.clientHeight - rocky.offsetWidth - 10 };
    next = 0;
    excursion = candidate.querySelector('.human-prop') ? 0 : excursion;
    if (!paused) {
      rocky.setAttribute('data-arriving', '');
      cancelAnimationFrame(arriving);
      arriving = requestAnimationFrame(() => {
        arriving = requestAnimationFrame(() => rocky.removeAttribute('data-arriving'));
      });
    }
    setState('inspect', 550);
  }

  function tick(time) {
    frame = 0;
    if (paused || document.hidden) return;

    const delta = previousTime === undefined ? 0 : Math.min(time - previousTime, 40);
    previousTime = time;
    if (state !== 'bump' && document.activeElement !== rocky) {
      const candidate = visibleRoute();
      if (candidate && candidate !== route) moveTo(candidate);
      if (candidate) {
        elapsed += delta;
        if (state === 'travel') {
          const t = clamp(elapsed / duration, 0, 1);
          const eased = t * t * (3 - 2 * t);
          pose = {
            x: start.x + (destination.x - start.x) * eased,
            y: start.y + (destination.y - start.y) * eased,
            angle: destination.angle,
            facing: destination.facing
          };
          render();
          if (t === 1 && destination.stop) {
            setState(destination.stop, destination.stop === 'rest' ? 1850 : 1000);
          } else if (t === 1) {
            walk();
          }
        } else if (elapsed >= duration) {
          walk();
        }
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    document.body.toggleAttribute('data-motion-paused', paused);
    control.setAttribute('aria-pressed', String(paused));
    control.textContent = paused ? 'Resume motion' : 'Pause motion';
    previousTime = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(bumpTimeout);
    setState('rest', 450);
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  }

  control.hidden = false;
  control.addEventListener('click', () => {
    paused = !paused;
    syncMotion();
  });
  preference.addEventListener('change', event => {
    paused = event.matches;
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  window.addEventListener('resize', () => {
    pose = { ...resting, y: route.clientHeight - rocky.offsetWidth - 10 };
    next = 0;
    setState('rest', 400);
  });
  rocky.addEventListener('click', () => {
    clearTimeout(bumpTimeout);
    setState('bump', 850);
    bumpTimeout = setTimeout(() => setState('rest', 560), 850);
  });

  syncMotion();
})();
