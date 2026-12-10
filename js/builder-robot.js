{
  const robot = document.querySelector('.builder-robot');
  const footer = robot.closest('footer');
  const blueprint = robot.querySelector('.robot-blueprint');
  const greeting = robot.querySelector('.robot-greeting');
  const lights = robot.querySelectorAll('.robot-powered');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const phases = [
    ['body', .10, .25, 0, -11, -5, 38, 68],
    ['legs', .25, .40, 0, 11, 0, 38, 84],
    ['head', .40, .60, 0, -13, 7, 38, 42],
    ['left', .60, .75, -7, 5, -15, 25, 61],
    ['right', .75, .90, 7, 2, 16, 51, 63],
  ].map(([name, ...movement]) => [robot.querySelector(`[data-robot-part="${name}"]`), ...movement]);
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  let frame = 0;

  function update() {
    frame = 0;
    const enabled = motion.matches && !document.body.hasAttribute('data-builder-paused');
    robot.toggleAttribute('hidden', !enabled);
    if (!enabled) return;

    const root = document.scrollingElement;
    const range = root.scrollHeight - root.clientHeight;
    const atEnd = range > 0 && root.scrollTop >= range - 2;
    const progress = atEnd ? 1 : range > 0 ? clamp(root.scrollTop / range) : 0;
    const landing = ease(clamp((progress - .97) / .03));
    const power = ease(clamp((progress - .90) / .07));
    const minTop = parseFloat(getComputedStyle(robot).getPropertyValue('--robot-min-top')) || 0;
    const top = Math.max(minTop, Math.min(145, innerHeight * .15));
    const end = Math.min(root.clientHeight, footer.getBoundingClientRect().bottom) - robot.getBoundingClientRect().height;

    robot.toggleAttribute('data-landed', atEnd);
    robot.style.setProperty('--robot-y', `${top + (end - top) * landing}px`);
    blueprint.setAttribute('opacity', (.68 * (1 - ease(clamp((progress - .1) / .58)))).toFixed(3));

    for (const [part, start, finish, x, y, angle, cx, cy] of phases) {
      const progressInPhase = ease(clamp((progress - start) / (finish - start)));
      const outstanding = 1 - progressInPhase;
      part.setAttribute('opacity', progressInPhase.toFixed(3));
      part.setAttribute('transform', `translate(${x * outstanding} ${y * outstanding}) rotate(${angle * outstanding} ${cx} ${cy})`);
    }

    for (const light of lights) light.setAttribute('opacity', power.toFixed(3));
    greeting.setAttribute('opacity', ease(clamp((progress - .987) / .013)).toFixed(3));
  }

  function schedule() {
    if (!frame && !document.hidden && !document.documentElement.hasAttribute('data-portfolio-suspended')) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('portfolio:visibility', schedule);
  motion.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['data-builder-paused'] });
  schedule();
}
