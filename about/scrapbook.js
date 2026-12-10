(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const decorations = [...document.querySelectorAll('[data-human-motion]')];

  function syncRoute() {
    const route = document.querySelector('.human-route');
    const svg = route.querySelector('svg');
    const paused = preference.matches || document.documentElement.hasAttribute('data-portfolio-suspended') || document.body.hasAttribute('data-motion-paused')
      || !route.classList.contains('human-in-view');
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('human-in-view', entry.isIntersecting);
    syncRoute();
  });
  for (const decoration of decorations) visibility.observe(decoration);
  new MutationObserver(syncRoute).observe(document.body, { attributeFilter: ['data-motion-paused'] });
  preference.addEventListener('change', syncRoute);
  document.addEventListener('portfolio:visibility', syncRoute);
  syncRoute();

  const dialog = document.querySelector('.human-lightbox');
  const photo = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  let opener;

  for (const link of document.querySelectorAll('[data-human-photo]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      opener = link;
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      caption.textContent = link.querySelector('.human-caption').textContent;
      dialog.showModal();
    });
  }

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus());
})();
