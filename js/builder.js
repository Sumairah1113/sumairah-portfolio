{
  const toggle = document.querySelector('.builder-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const illustrations = document.querySelectorAll('[data-builder-motion]');
  const counts = [...document.querySelectorAll('[data-builder-count]')];
  let countFrame = 0;
  let countStarted = false;
  let reportTimer = 0;
  const report = document.querySelector('.builder-report');

  const still = () => reduced.matches || document.hidden || document.documentElement.hasAttribute('data-portfolio-suspended') || document.body.hasAttribute('data-builder-paused');

  function renderCounts(progress) {
    for (const element of counts) {
      const { builderCount, prefix, suffix } = element.dataset;
      element.textContent = `${prefix}${Math.round(Number(builderCount) * progress)}${suffix}`;
    }
  }

  function startCounts() {
    if (countStarted || still()) return;
    countStarted = true;
    const start = performance.now();
    function tick(time) {
      const fraction = Math.min(1, (time - start) / 900);
      renderCounts(1 - (1 - fraction) ** 3);
      countFrame = fraction < 1 ? requestAnimationFrame(tick) : 0;
    }
    countFrame = requestAnimationFrame(tick);
  }

  function finishOneShots() {
    if (countFrame) {
      cancelAnimationFrame(countFrame);
      countFrame = 0;
      renderCounts(1);
    }
    if (reportTimer) {
      clearTimeout(reportTimer);
      reportTimer = 0;
      report.classList.remove('is-revealing');
    }
  }

  function syncPreference() {
    if (toggle) toggle.hidden = reduced.matches;
    document.body.toggleAttribute('data-builder-hidden', document.hidden);
    if (still()) finishOneShots();
  }

  toggle?.addEventListener('click', () => {
    const paused = document.body.toggleAttribute('data-builder-paused');
    toggle.setAttribute('aria-pressed', String(paused));
    const label = paused ? 'Resume decorative motion' : 'Pause decorative motion';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    syncPreference();
  });
  reduced.addEventListener('change', syncPreference);
  document.addEventListener('visibilitychange', syncPreference);
  document.addEventListener('portfolio:visibility', syncPreference);
  syncPreference();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        const firstVisit = !target.classList.contains('is-visible');
        target.classList.toggle('is-visible', isIntersecting);
        if (isIntersecting && firstVisit && target.matches('.builder-impact')) startCounts();
        if (target === report && isIntersecting && !report.dataset.revealed) {
          report.dataset.revealed = 'true';
          if (!still()) {
            report.classList.add('is-revealing');
            reportTimer = setTimeout(() => {
              reportTimer = 0;
              report.classList.remove('is-revealing');
            }, 950);
          }
        }
      }
    });
    for (const figure of illustrations) observer.observe(figure);
  } else {
    for (const figure of illustrations) figure.classList.add('is-visible');
  }
}
