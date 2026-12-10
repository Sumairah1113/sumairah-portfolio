{
  const toggle = document.querySelector('.builder-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const illustrations = document.querySelectorAll('[data-builder-motion]');

  function syncPreference() {
    toggle.hidden = reduced.matches;
  }

  toggle.addEventListener('click', () => {
    const paused = document.body.toggleAttribute('data-builder-paused');
    toggle.setAttribute('aria-pressed', String(paused));
  });
  reduced.addEventListener('change', syncPreference);
  syncPreference();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (target.classList.contains('builder-report')) {
          if (isIntersecting) target.classList.add('is-visible');
        } else {
          target.classList.toggle('is-visible', isIntersecting);
        }
      }
    });
    for (const figure of illustrations) observer.observe(figure);
  } else {
    for (const figure of illustrations) figure.classList.add('is-visible');
  }
}
