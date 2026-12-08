(() => {
  if (!localInspector) return;
  const style = document.createElement('style');
  style.textContent = `
    .intro-inspector {
      position: absolute; inset: auto 1rem 4rem auto; z-index: 22;
      display: grid; gap: .45rem; max-width: calc(100% - 2rem);
      padding: .75rem; color: #faf6ed; background: #101d38;
      box-shadow: 0 2px 18px #0006; border: 1px solid #c8ddf1; border-radius: .4rem;
      font: .85rem/1.25 system-ui;
    }
    .intro-inspector label { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
    .intro-inspector select, .intro-inspector input { max-width: 100%; }
    .intro-inspector button { justify-self: start; border: 1px solid currentColor; padding: .2rem .5rem; }
    .intro-inspector output { max-width: 27rem; }
    .sr-inspecting { transition: none; }
    .intro-type-guides :is(h2, .sr-note, .sr-ink-reveal, .sr-expressive) { outline: 1px dashed #d13283; }
    .intro-doodle-guides .sr-doodle { outline: 1px dashed #1682c3; }
  `;
  document.head.append(style);
  const panel = document.createElement('aside');
  panel.className = 'intro-inspector';
  panel.setAttribute('aria-label', 'Local scene inspector');
  panel.innerHTML = `
    <label>Scene <select></select></label>
    <label>Time <input type="range" min="0" max="${duration}" step=".01"></label>
    <label><input type="checkbox" name="type"> Typography guides</label>
    <label><input type="checkbox" name="doodle"> Doodle guides</label>
    <button type="button">Completed reveal</button>
    <output></output>
  `;
  const select = panel.querySelector('select');
  const scrubber = panel.querySelector('input[type="range"]');
  const output = panel.querySelector('output');
  scenes.forEach(({ name }, index) => select.add(new Option(`${index + 1}. ${name}`, index)));
  dialog.append(panel);
  player.classList.add('sr-inspecting');

  function inspect(time) {
    const position = Math.max(0, Math.min(duration - .01, time));
    const index = scenes.findLastIndex(item => item.at <= position);
    const current = scenes[index];
    show(index);
    if (index === 0) drawPrelude(position);
    scene.querySelectorAll('*').forEach(node => {
      node.getAnimations().forEach(animation => {
        animation.pause();
        animation.currentTime = (position - current.at) * 1000;
      });
    });
    progress.value = position;
    scrubber.value = position;
    select.value = index;
    const beats = current.cues.map(({ time }) => (current.at + time).toFixed(2)).join(' · ');
    output.textContent = `${position.toFixed(2)} s · Cues: ${beats}`;
  }

  function complete(index) {
    inspect((scenes[index + 1]?.at ?? duration) - .7);
  }

  select.addEventListener('change', () => complete(Number(select.value)));
  scrubber.addEventListener('input', () => inspect(Number(scrubber.value)));
  panel.querySelector('button').addEventListener('click', () => complete(Number(select.value)));
  panel.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.addEventListener('change', () => player.classList.toggle(`intro-${input.name}-guides`, input.checked));
  });
  dialog.addEventListener('close', () => {
    panel.remove();
    player.classList.remove('sr-inspecting', 'intro-type-guides', 'intro-doodle-guides');
    pause.hidden = false;
  }, { once: true });
  paused = true;
  pause.hidden = true;
  mute.hidden = true;
  dialog.showModal();
  complete(0);
})();
