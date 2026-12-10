{
  const carousel = document.querySelector('[data-project-carousel]');
  const collection = carousel.querySelector('.project-collection');
  const cards = [...collection.querySelectorAll('.project-entry')];
  const titles = cards.map(card => card.querySelector('h3').textContent);
  const links = cards.map(card => card.querySelector('.text-link'));
  const navigation = carousel.querySelector('.carousel-navigation');
  const mode = carousel.querySelector('[data-carousel-mode]');
  const counter = carousel.querySelector('.carousel-counter');
  const status = carousel.querySelector('.carousel-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dwell = 7000;
  const transition = 850;
  const wrap = index => (index + cards.length) % cards.length;
  let current = 0;
  let grid = false;
  let visible = false;
  let hovered = carousel.matches(':hover');
  let gesture;
  let ignoreClick = false;
  let elapsed = 0;
  let previousTime;
  let frame;
  let artworkTimer;
  let settleUntil = 0;

  const indicators = titles.map((title, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show project ${index + 1} of ${cards.length}: ${title}`);
    button.addEventListener('click', () => select(index));
    carousel.querySelector('.carousel-indicators').append(button);
    return button;
  });

  function slotFor(index) {
    const offset = wrap(index - current);
    if (offset === 0) return 'active';
    if (offset === 1) return 'next';
    if (offset === cards.length - 1) return 'previous';
    return offset <= cards.length / 2 ? 'after' : 'before';
  }

  const outer = slot => slot === 'before' || slot === 'after';

  function updateCards(animate = false) {
    const focusedCard = document.activeElement.closest('.project-entry');
    if (!grid && focusedCard && focusedCard !== cards[current]) collection.focus({ preventScroll: true });
    clearTimeout(artworkTimer);

    for (const [index, card] of cards.entries()) {
      const past = card.dataset.slot;
      const slot = slotFor(index);
      const active = grid || slot === 'active';
      card.toggleAttribute('data-no-transition', !animate || (outer(past) && outer(slot)));
      card.dataset.slot = slot;
      card.setAttribute('aria-hidden', String(!active));
      links[index].tabIndex = active ? 0 : -1;
      if (grid || !outer(slot)) card.removeAttribute('data-art-paused');
      indicators[index].setAttribute('aria-current', String(index === current));
    }

    function pauseFarArtwork() {
      for (const card of cards) card.toggleAttribute('data-art-paused', !grid && outer(card.dataset.slot));
    }
    if (animate) artworkTimer = setTimeout(pauseFarArtwork, transition);
    else pauseFarArtwork();

    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  }

  function running() {
    return !document.documentElement.hasAttribute('data-portfolio-suspended') && visible && !grid && !hovered && !gesture && !document.hidden &&
      !reduced.matches && !document.body.hasAttribute('data-motion-paused') && !carousel.matches(':focus-within');
  }

  function syncClock() {
    if (running()) {
      if (frame === undefined) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = undefined;
      previousTime = undefined;
    }
  }

  function tick(time) {
    frame = undefined;
    if (!running()) {
      previousTime = undefined;
      return;
    }

    if (previousTime !== undefined && time >= settleUntil) elapsed += time - Math.max(previousTime, settleUntil);
    previousTime = time;
    if (elapsed >= dwell) select(wrap(current + 1), false);
    syncClock();
  }

  function select(index, manual = true) {
    const changed = index !== current;
    current = index;
    if (changed) {
      updateCards(true);
      settleUntil = performance.now() + transition;
    }
    if (manual && changed) status.textContent = `${titles[current]}, project ${current + 1} of ${cards.length}.`;
    elapsed = 0;
    previousTime = undefined;
    syncClock();
  }

  for (const button of carousel.querySelectorAll('[data-carousel-step]')) {
    button.addEventListener('click', () => select(wrap(current + Number(button.dataset.carouselStep))));
  }

  mode.addEventListener('click', () => {
    grid = !grid;
    mode.textContent = grid ? 'Return to carousel' : 'View all projects';
    mode.setAttribute('aria-expanded', String(grid));
    carousel.dataset.mode = grid ? 'grid' : 'carousel';
    navigation.hidden = grid;
    updateCards();
    select(current);
  });

  carousel.addEventListener('keydown', event => {
    if (grid || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(wrap(current + (event.key === 'ArrowRight' ? 1 : -1)));
  });

  collection.addEventListener('click', event => {
    if (grid) return;
    if (ignoreClick) {
      event.preventDefault();
      ignoreClick = false;
      return;
    }
    const index = cards.indexOf(event.target.closest('.project-entry'));
    if (index < 0 || index === current || outer(cards[index].dataset.slot)) return;
    event.preventDefault();
    select(index);
  });

  collection.addEventListener('pointerdown', event => {
    if (grid || !event.isPrimary || event.button !== 0) return;
    ignoreClick = false;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
    syncClock();
  });
  collection.addEventListener('dragstart', event => {
    if (!grid && gesture) event.preventDefault();
  });
  window.addEventListener('pointermove', event => {
    if (event.pointerId !== gesture?.id || gesture.horizontal) return;
    const x = Math.abs(event.clientX - gesture.x);
    const y = Math.abs(event.clientY - gesture.y);
    if (x > 12 && x > y * 1.3) {
      gesture.horizontal = true;
      if (event.pointerType === 'mouse') window.getSelection()?.removeAllRanges();
    }
  });
  function endGesture(event) {
    if (event.pointerId !== gesture?.id) return;
    const distance = event.clientX - gesture.x;
    const swipe = event.type === 'pointerup' && gesture.horizontal && Math.abs(distance) >= 40;
    ignoreClick = gesture.horizontal;
    gesture = undefined;
    if (swipe) select(wrap(current + (distance < 0 ? 1 : -1)));
    else syncClock();
  }
  window.addEventListener('pointerup', endGesture);
  window.addEventListener('pointercancel', endGesture);

  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    syncClock();
  });
  carousel.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return;
    hovered = false;
    syncClock();
  });
  carousel.addEventListener('focusin', syncClock);
  carousel.addEventListener('focusout', () => queueMicrotask(syncClock));
  document.addEventListener('visibilitychange', syncClock);
  document.addEventListener('portfolio:visibility', syncClock);
  reduced.addEventListener('change', () => select(current, false));
  new MutationObserver(syncClock).observe(document.body, { attributes: true, attributeFilter: ['data-motion-paused'] });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .2;
    syncClock();
  }, { threshold: .2 }).observe(collection);

  carousel.dataset.mode = 'carousel';
  carousel.querySelector('.carousel-toolbar').hidden = false;
  navigation.hidden = false;
  updateCards();
}
