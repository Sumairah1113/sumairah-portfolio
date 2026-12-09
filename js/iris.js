const preference = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.iris-motion-toggle');
let paused = false;

function updateMotionControl() {
  motionToggle.hidden = preference.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  document.body.toggleAttribute('data-motion-paused', paused);
}

motionToggle.addEventListener('click', () => {
  paused = !paused;
  updateMotionControl();
});
preference.addEventListener('change', updateMotionControl);
updateMotionControl();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('is-in-view', isIntersecting);
  });
  for (const region of document.querySelectorAll('[data-iris-motion]')) observer.observe(region);
}

const viewer = document.querySelector('.iris-viewer');
const viewerImage = viewer.querySelector('img');
const viewerLabel = viewer.querySelector('#iris-viewer-label');
let opener;

if (typeof viewer.showModal === 'function') {
  for (const link of document.querySelectorAll('[data-enlarge]')) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      viewerImage.src = link.href;
      viewerImage.alt = link.querySelector('img').alt;
      viewerLabel.textContent = link.dataset.caption;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    viewerImage.removeAttribute('src');
  });
}
