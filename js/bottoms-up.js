import './bottoms-up-demo.js?v=36cbb7032734';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pauseButton = document.querySelector('.bu-motion-toggle');
let paused = false;
function syncMotion() {
  pauseButton.hidden = motion.matches;
  pauseButton.setAttribute('aria-pressed', String(paused));
  document.body.toggleAttribute('data-motion-paused', paused);
}
pauseButton.addEventListener('click', () => {
  paused = !paused;
  syncMotion();
});
motion.addEventListener('change', syncMotion);
syncMotion();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('is-in-view', isIntersecting);
      if (isIntersecting && target.matches('.bu-notebook, .bu-timeline')) target.classList.add('is-drawn');
    }
  });
  for (const section of document.querySelectorAll('[data-bu-motion]')) observer.observe(section);
}

const viewer = document.querySelector('.bu-viewer');
if (typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('img');
  let opener;
  for (const link of document.querySelectorAll('[data-bu-enlarge]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.querySelector('#bu-viewer-title').textContent = link.dataset.caption;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    opener.focus({ preventScroll: true });
    image.removeAttribute('src');
  });
}

const feedback = document.querySelector('.bu-feedback-demo');
const save = feedback.querySelector('[data-bu-feedback-save]');
const message = feedback.querySelector('[data-bu-feedback-status]');
const undo = feedback.querySelector('[data-bu-feedback-undo]');
const reset = feedback.querySelector('[data-bu-feedback-reset]');
let saved = false;
function updateFeedback(status = '') {
  const visible = feedback.querySelector(':checked').value === 'clear';
  save.textContent = saved && visible ? '✓ Saved' : 'Save event';
  save.setAttribute('aria-pressed', String(saved && visible));
  undo.hidden = !saved || !visible;
  message.textContent = visible ? status || (saved ? 'Event saved. You can undo this action.' : '') : '';
}
save.disabled = reset.disabled = false;
feedback.addEventListener('change', () => updateFeedback());
save.addEventListener('click', () => { saved = true; updateFeedback(); });
undo.addEventListener('click', () => { saved = false; updateFeedback('Save undone.'); save.focus(); });
reset.addEventListener('click', () => { saved = false; updateFeedback(); });
