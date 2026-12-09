const preference = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.gap-motion-toggle');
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

for (const marker of document.querySelectorAll('.gap-train')) {
  const route = document.getElementById(marker.dataset.track);
  marker.style.offsetPath = `path("${route.getAttribute('d')}")`;
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('is-in-view', isIntersecting);
      if (isIntersecting && target.classList.contains('gap-trace')) target.classList.add('is-drawn');
    }
  });
  for (const region of document.querySelectorAll('[data-gap-motion]')) observer.observe(region);
}
