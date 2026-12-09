const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const animatedSections = document.querySelectorAll('[data-draw], .project-cover, .friction-panel');
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    target.classList.toggle('is-in-view', isIntersecting);
    if (isIntersecting && target.hasAttribute('data-draw')) target.classList.add('is-drawn');
  }
  syncNetwork();
});
for (const section of animatedSections) observer.observe(section);

const hero = document.querySelector('.academic-hero');
const motionToggle = document.querySelector('.motion-toggle');
let paused = false;
const resetGaze = () => {
  hero.style.removeProperty('--hero-eye-x');
  hero.style.removeProperty('--hero-eye-y');
};
hero.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || motionPreference.matches || paused) return;
  const eyes = hero.querySelector('.hero-eyes').getBoundingClientRect();
  const limit = (value, radius) => Math.max(-radius, Math.min(value, radius));
  hero.style.setProperty('--hero-eye-x', `${limit((event.clientX - eyes.left - eyes.width / 2) / 18, 21)}px`);
  hero.style.setProperty('--hero-eye-y', `${limit((event.clientY - eyes.top - eyes.height / 2) / 17, 15)}px`);
}, { passive: true });
hero.addEventListener('pointerleave', resetGaze);
function updateMotion() {
  motionToggle.hidden = motionPreference.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  document.body.toggleAttribute('data-motion-paused', paused);
  if (paused || motionPreference.matches) resetGaze();
  syncNetwork();
}
motionToggle.addEventListener('click', () => {
  paused = !paused;
  updateMotion();
});
motionPreference.addEventListener('change', updateMotion);

const network = document.querySelector('.research-network');
const stage = network.querySelector('.network-stage');
const core = network.querySelector('.network-core');
const topics = [...network.querySelectorAll('.network-branches details')];
const orbs = topics.map(topic => topic.querySelector('.network-orb'));
const connections = [...network.querySelectorAll('.network-lines path')];
let networkFrame;

function drawConnections() {
  const bounds = stage.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  function center(node) {
    const rect = node.getBoundingClientRect();
    return [
      (rect.left + rect.width / 2 - bounds.left) * 1000 / bounds.width,
      (rect.top + rect.height / 2 - bounds.top) * 300 / bounds.height,
    ].map(Math.round);
  }
  const [x, y] = center(core);
  const endpoints = orbs.map(center);
  for (const [index, [endX, endY]] of endpoints.entries()) {
    const first = Math.round(x + (endX - x) * .45);
    const second = Math.round(x + (endX - x) * .63);
    connections[index].setAttribute('d', `M${x} ${y}C${first} ${y},${second} ${endY},${endX} ${endY}`);
  }
}

function syncNetwork() {
  cancelAnimationFrame(networkFrame);
  if (!network.classList.contains('is-in-view')) return;
  drawConnections();
  if (!paused && !motionPreference.matches && !document.hidden) networkFrame = requestAnimationFrame(syncNetwork);
}

function highlightConnection() {
  for (const [index, topic] of topics.entries()) {
    const summary = topic.querySelector('summary');
    connections[index].classList.toggle('is-selected', topic.open);
    connections[index].classList.toggle('is-highlighted', orbs[index].matches(':hover') || summary.matches(':focus-visible'));
  }
}
for (const [index, topic] of topics.entries()) {
  topic.addEventListener('toggle', highlightConnection);
  orbs[index].addEventListener('pointerenter', highlightConnection);
  orbs[index].addEventListener('pointerleave', highlightConnection);
  topic.querySelector('summary').addEventListener('focus', highlightConnection);
  topic.querySelector('summary').addEventListener('blur', () => requestAnimationFrame(highlightConnection));
}
window.addEventListener('resize', syncNetwork);
document.addEventListener('visibilitychange', syncNetwork);
highlightConnection();
updateMotion();

const transit = document.querySelector('.cover-transit');
for (const color of ['blue', 'green']) {
  const route = transit.querySelector(`.route-${color}`);
  transit.querySelector(`.train-${color}`).style.offsetPath = `path("${route.getAttribute('d')}")`;
}

for (const form of document.querySelectorAll('.demo')) {
  const panel = form.closest('.friction-panel');
  const original = () => form.elements.version.value === 'original';
  const mark = () => panel.toggleAttribute('data-annotated', original());
  form.addEventListener('change', event => {
    if (event.target.name === 'version') panel.removeAttribute('data-annotated');
    if (event.target.name === 'travel' && event.target.value === 'yes') panel.removeAttribute('data-annotated');
  });

  switch (form.dataset.demo) {
    case 'trip':
      form.addEventListener('invalid', () => {
        if (form.elements.travel.value === 'no') mark();
      }, true);
      break;
    case 'restart':
      form.addEventListener('submit', () => panel.toggleAttribute('data-annotated', original() && !form.querySelector('[data-restore]').hidden));
      form.querySelector('[data-restore]').addEventListener('click', () => panel.removeAttribute('data-annotated'));
      break;
    case 'trust':
      form.querySelector('[data-reserve]').addEventListener('click', mark);
      break;
    case 'count':
      form.addEventListener('submit', () => panel.toggleAttribute('data-annotated', original() && form.elements.response.getAttribute('aria-invalid') === 'true'));
      form.elements.response.addEventListener('input', () => panel.removeAttribute('data-annotated'));
      break;
  }
}
