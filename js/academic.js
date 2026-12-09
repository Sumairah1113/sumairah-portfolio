function setAnnotation(form, visible) {
  if (form.dataset.variant === 'original') {
    form.closest('.friction-panel').toggleAttribute('data-annotated', visible);
  }
}

function tripDemo(form, status, improved) {
  const { travel, returnDate } = form.elements;
  const dateGroup = form.querySelector('[data-return]');
  function update() {
    const needsDate = !improved || travel.value === 'yes';
    dateGroup.hidden = !needsDate;
    returnDate.required = needsDate;
    returnDate.disabled = !needsDate;
    returnDate.removeAttribute('aria-invalid');
    status.textContent = '';
    setAnnotation(form, false);
  }

  form.addEventListener('change', update);
  returnDate.addEventListener('invalid', () => {
    returnDate.setAttribute('aria-invalid', 'true');
    status.textContent = improved ? 'Enter your return date before checking your answer.' : 'A return date is required.';
    setAnnotation(form, travel.value === 'no');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
    status.textContent = 'Answer accepted in this demo.';
  });

  update();
  return update;
}

function restartDemo(form, status, improved) {
  const { exampleName, code, note } = form.elements;
  const fields = [exampleName, code, note];
  const sections = form.querySelectorAll('[data-step]');
  const restore = form.querySelector('[data-restore]');
  let snapshot;

  function step(number, focus) {
    for (const section of sections) section.hidden = Number(section.dataset.step) !== number;
    focus?.focus();
  }

  function clearCodeError() {
    code.removeAttribute('aria-invalid');
    code.removeAttribute('aria-describedby');
    status.textContent = '';
  }

  function next() {
    clearCodeError();
    step(2, note);
  }

  form.querySelector('[data-next]').addEventListener('click', next);
  form.querySelector('[data-back]').addEventListener('click', () => step(1, code));
  code.addEventListener('input', clearCodeError);
  restore?.addEventListener('click', () => {
    fields.forEach((field, index) => { field.value = snapshot[index]; });
    restore.hidden = true;
    snapshot = undefined;
    status.textContent = 'Your example answers are restored.';
    setAnnotation(form, false);
    step(1, code);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (sections[1].hidden) {
      next();
    } else if (/^\d{3}$/.test(code.value.trim())) {
      status.textContent = 'Example accepted. All entries were kept.';
      if (restore) restore.hidden = true;
      snapshot = undefined;
      setAnnotation(form, false);
    } else if (improved) {
      code.setAttribute('aria-invalid', 'true');
      code.setAttribute('aria-describedby', status.id);
      status.textContent = 'Enter a three-digit reference code. Your other answers are still here.';
      step(1, code);
    } else {
      snapshot = fields.map(field => field.value);
      for (const field of fields) field.value = '';
      restore.hidden = false;
      status.textContent = 'The original form reset every answer.';
      setAnnotation(form, true);
      step(1, exampleName);
    }
  });

  return () => {
    snapshot = undefined;
    if (restore) restore.hidden = true;
    clearCodeError();
    step(1);
  };
}

function trustDemo(form, status) {
  form.querySelector('[data-reserve]').addEventListener('click', () => {
    status.textContent = 'Registration preview. The next step would ask for an email to confirm your place.';
    setAnnotation(form, true);
  });
  return () => { status.textContent = ''; };
}

const responseLimit = 200;
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

function countDemo(form, status, improved) {
  const response = form.elements.response;
  const counter = form.querySelector('output');
  const count = () => Array.from(segmenter?.segment(response.value) ?? response.value).length;

  const correction = excess => `Remove ${excess} ${excess === 1 ? 'character' : 'characters'} to continue.`;

  function update() {
    const amount = count();
    if (counter) counter.textContent = `${amount} of ${responseLimit} characters used`;
    response.removeAttribute('aria-invalid');
    status.textContent = '';
    setAnnotation(form, false);
    if (improved && amount > responseLimit) {
      response.setAttribute('aria-invalid', 'true');
      status.textContent = correction(amount - responseLimit);
    }
    return amount;
  }

  response.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const excess = update() - responseLimit;
    if (excess <= 0) {
      status.textContent = 'Example response accepted.';
      return;
    }
    response.setAttribute('aria-invalid', 'true');
    status.textContent = improved
      ? correction(excess)
      : 'Your answer must be between 0–200.';
    setAnnotation(form, true);
  });

  update();
  return update;
}

const initializeDemo = { trip: tripDemo, restart: restartDemo, trust: trustDemo, count: countDemo };
for (const panel of document.querySelectorAll('.friction-panel')) {
  const resets = Array.from(panel.querySelectorAll('form[data-demo]'), form => {
    const status = form.querySelector('[role="status"]');
    const reset = initializeDemo[form.dataset.demo](form, status, form.dataset.variant === 'improved');
    return () => {
      form.reset();
      reset();
    };
  });

  const resetButton = panel.querySelector('.friction-reset');
  resetButton.addEventListener('click', () => {
    for (const reset of resets) reset();
    panel.removeAttribute('data-annotated');
    panel.querySelector('.friction-reset-status').textContent = 'Both examples reset.';
  });
}
