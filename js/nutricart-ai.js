const preference = matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('.nutri-motion-toggle');
let paused = false;
function updateMotion() {
  motionButton.hidden = preference.matches;
  motionButton.setAttribute('aria-pressed', String(paused));
  document.body.toggleAttribute('data-motion-paused', paused);
}
motionButton.addEventListener('click', () => {
  paused = !paused;
  updateMotion();
});
preference.addEventListener('change', updateMotion);
updateMotion();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('is-in-view', isIntersecting);
  });
  for (const region of document.querySelectorAll('[data-nutri-motion]')) observer.observe(region);
}

const viewer = document.querySelector('.nutri-viewer');
if (typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('img');
  const title = viewer.querySelector('#nutri-viewer-title');
  let opener;
  for (const link of document.querySelectorAll('[data-nutri-enlarge]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      title.textContent = link.dataset.caption;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    opener.focus({ preventScroll: true });
    image.removeAttribute('src');
  });
}
