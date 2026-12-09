const demos = document.querySelectorAll('form[data-demo]');

function redesign(form) {
  return form.elements.version.value === 'improved';
}

for (const form of demos) {
  form.addEventListener('change', event => {
    if (event.target.name !== 'version') return;
    form.dataset.version = form.elements.version.value;
    form.querySelector('[role="status"]').textContent = '';
  });
}

const trip = document.querySelector('[data-demo="trip"]');
const date = trip.elements.returnDate;
function updateTrip() {
  const needsDate = !redesign(trip) || trip.elements.travel.value === 'yes';
  trip.querySelector('[data-return]').hidden = !needsDate;
  date.disabled = !needsDate;
  date.required = needsDate;
  trip.querySelector('[role="status"]').textContent = '';
}
trip.addEventListener('change', updateTrip);
trip.addEventListener('submit', event => {
  event.preventDefault();
  trip.querySelector('[role="status"]').textContent = 'Answer accepted in this demo.';
});

const restart = document.querySelector('[data-demo="restart"]');
const fields = ['exampleName', 'code', 'note'].map(name => restart.elements[name]);
const [exampleName, code, note] = fields;
const restartStatus = restart.querySelector('[role="status"]');
const restore = restart.querySelector('[data-restore]');
let snapshot;
function step(number, focus) {
  for (const section of restart.querySelectorAll('[data-step]')) {
    section.hidden = Number(section.dataset.step) !== number;
  }
  focus.focus();
}
restart.querySelector('[data-next]').addEventListener('click', () => {
  restartStatus.textContent = '';
  step(2, note);
});
restart.querySelector('[data-back]').addEventListener('click', () => {
  restartStatus.textContent = '';
  step(1, code);
});
restore.addEventListener('click', () => {
  fields.forEach((field, index) => { field.value = snapshot[index]; });
  restore.hidden = true;
  snapshot = undefined;
  restartStatus.textContent = 'Your example answers are restored.';
  step(1, code);
});
code.addEventListener('input', () => {
  code.removeAttribute('aria-invalid');
  code.removeAttribute('aria-describedby');
});
restart.addEventListener('submit', event => {
  event.preventDefault();
  if (/^\d{3}$/.test(code.value.trim())) {
    restartStatus.textContent = 'Example accepted. All entries were kept.';
    return;
  }
  if (redesign(restart)) {
    code.setAttribute('aria-invalid', 'true');
    code.setAttribute('aria-describedby', restartStatus.id);
    restartStatus.textContent = 'Enter a three-digit reference code. Your other answers are still here.';
    step(1, code);
    return;
  }
  snapshot = fields.map(field => field.value);
  for (const field of fields) field.value = '';
  restore.hidden = false;
  restartStatus.textContent = 'The original form reset every answer. Restore your example to try the redesign.';
  step(1, exampleName);
});

const trust = document.querySelector('[data-demo="trust"]');
trust.querySelector('[data-reserve]').addEventListener('click', () => {
  trust.querySelector('[role="status"]').textContent = 'Registration preview. The next step would ask for an email to confirm your place.';
});

const countForm = document.querySelector('[data-demo="count"]');
const response = countForm.elements.response;
const limit = countForm.querySelector('#count-limit');
const counter = limit.querySelector('output');
const countStatus = countForm.querySelector('[role="status"]');
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const characterCount = () => Array.from(segmenter?.segment(response.value) ?? response.value).length;
function updateCounter() {
  const amount = characterCount();
  counter.textContent = `${amount} of 200 characters used`;
  response.removeAttribute('aria-invalid');
  countStatus.textContent = '';
}
response.addEventListener('input', updateCounter);
countForm.addEventListener('change', event => {
  if (event.target.name !== 'version') return;
  limit.hidden = !redesign(countForm);
  if (limit.hidden) response.removeAttribute('aria-describedby');
  else response.setAttribute('aria-describedby', limit.id);
  updateCounter();
});
countForm.addEventListener('submit', event => {
  event.preventDefault();
  const excess = characterCount() - 200;
  if (excess <= 0) {
    response.removeAttribute('aria-invalid');
    countStatus.textContent = 'Example response accepted.';
    return;
  }
  response.setAttribute('aria-invalid', 'true');
  countStatus.textContent = redesign(countForm) ? `Remove ${excess} ${excess === 1 ? 'character' : 'characters'} to continue.` : 'Your answer must be between 0–200.';
});
