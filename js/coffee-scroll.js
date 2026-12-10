{
  const illustration = document.querySelector('.coffee-companion');
  const cup = illustration.querySelector('.coffee-cup');
  const liquid = illustration.querySelector('.coffee-liquid');
  const droplets = [...illustration.querySelectorAll('.coffee-drops ellipse')];
  const stream = illustration.querySelector('.coffee-stream');
  const steam = illustration.querySelector('.coffee-steam');
  const cue = illustration.querySelector('.coffee-cue');
  const puddle = illustration.querySelector('.coffee-landing');
  const footer = illustration.closest('footer');
  const viewport = matchMedia('(min-width: 60rem) and (prefers-reduced-motion: no-preference)');
  const clamp = value => Math.min(1, Math.max(0, value));
  let frame = 0;

  function update() {
    frame = 0;
    const enabled = viewport.matches && !document.body.hasAttribute('data-motion-paused');
    illustration.toggleAttribute('hidden', !enabled);
    if (!enabled) return;

    const root = document.scrollingElement;
    const range = root.scrollHeight - root.clientHeight;
    const landed = range > 0 && root.scrollTop >= range - 2;
    const progress = landed ? 1 : range > 0 ? clamp(root.scrollTop / range) : 0;
    const drop = clamp((progress - .76) / .24);
    const landing = drop * drop * (3 - 2 * drop);
    const splash = clamp((progress - .947) / .053);
    const angle = 109 * progress ** .92;
    const drain = clamp((progress - .17) / .81);
    const fall = 13 * splash;
    const top = Math.max(82, Math.min(innerHeight * .17, 154));
    const artHeight = illustration.getBoundingClientRect().height;
    const footerBounds = footer.getBoundingClientRect();
    const end = Math.min(root.clientHeight, footerBounds.bottom) - artHeight;
    const footerVisible = clamp((root.clientHeight - footerBounds.top) / footerBounds.height);

    illustration.toggleAttribute('data-landed', landed);
    illustration.toggleAttribute('data-no-steam', progress >= .28);
    illustration.style.setProperty('--coffee-y', `${top + (end - top) * landing}px`);
    cup.setAttribute('transform', `translate(0 ${fall}) rotate(${angle} 34 54)`);
    liquid.setAttribute('transform', `rotate(${-angle} 34 54) translate(0 ${40 + 53 * drain})`);
    steam.setAttribute('opacity', 1 - clamp(progress / .28));
    cue.setAttribute('opacity', 1 - clamp(progress / .075));
    puddle.setAttribute('opacity', (landed ? 1 : splash * footerVisible).toFixed(3));

    // Transform the low point of the rim into the stationary coordinates used by the stream.
    const radians = angle * Math.PI / 180;
    const rimX = 34 + 20 * Math.cos(radians) + 11 * Math.sin(radians);
    const rimY = 54 + 20 * Math.sin(radians) - 11 * Math.cos(radians) + fall;
    const flow = clamp((progress - .47) / .12) * (1 - clamp((progress - .83) / .15));
    const length = 10 + flow * 12;
    stream.setAttribute('d', `M${rimX} ${rimY}q2 4 2 ${length}`);
    stream.setAttribute('opacity', flow.toFixed(3));

    for (const [index, droplet] of droplets.entries()) {
      const start = .245 + index * .048;
      const phase = Math.max(0, (progress - start) * (13 - index * 2)) % 1;
      const opacity = clamp((progress - start) / .027) * (1 - clamp((progress - .9) / .083)) * (1 - phase ** 2);
      droplet.setAttribute('cx', rimX + phase * (2 + index));
      droplet.setAttribute('cy', rimY + 3 + phase ** 2 * (33 - index * 5));
      droplet.setAttribute('opacity', opacity.toFixed(3));
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  viewport.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['data-motion-paused'] });
  schedule();
}
