const colors = { navy: '#101d38',ivory:'#faf6ed',blue:'#c8ddf1',yellow:'#f8e6a0',green:'#193f35',brown:'#51382d'};
const reveal = (text, delay = 0) => `<span class="sr-reveal"><span style="--d:${delay}s">${text}</span></span>`;
const line = (text, delay = .3, className = '') => `<p class="sr-slide ${className}" style="--d:${delay}s">${text}</p>`;
const doodles = `<div class="sr-doodles" style="--d:.7s"><svg viewBox="0 0 48 48"><path d="M8 27h32v12H8zM8 31q4 5 8 0t8 0 8 0 8 0M13 27v-6h22v6M24 21v-9M24 12q-5-4 0-9 5 5 0 9"/></svg><svg viewBox="0 0 48 48"><circle cx="22" cy="25" r="15"/><path d="M10 15l23 21M8 23l19 16M16 12l21 19M12 34l23-19M21 39l16-16M34 34q12 0 9 9"/></svg><svg viewBox="0 0 48 48"><path d="M24 7C3 7 3 32 17 38q7 3 7-5t8-5c16 2 17-21-8-21Z"/><circle cx="15" cy="17" r="2"/><circle cx="24" cy="13" r="2"/><circle cx="34" cy="19" r="2"/><circle cx="12" cy="26" r="2"/></svg><svg viewBox="0 0 48 48"><path d="M24 13Q14 6 5 9v29q9-3 19 4 10-7 19-4V9q-9-3-19 4v29"/></svg></div>`;
const scenes = [
  {
    at: 0, b: 'navy', c: 'ivory', a: 'blue',
    html: `<h2>${reveal('<span class="sr-type">hi, stranger</span><span class="sr-cursor"></span>')}</h2>`,
  },
  {
    at: 3, b: 'navy', c: 'ivory', a: 'blue',
    html: `<h2>${reveal('Looking for someone')}${reveal('<em class="sr-accent">who thinks differently?</em>',.45)}</h2>`,
  },
  {
    at: 6, b: 'blue', c: 'navy', a: 'brown',
    html: `<h2 class="sr-punch">Convenient.</h2>${line('Thinking is somewhat of a hobby of mine.',.55)}`,
  },
  {
    at: 8, b: 'ivory', c: 'navy', a: 'brown',
    html: `<p class="sr-kicker sr-slide">I'M</p><h2 class="sr-script" style="--d:.15s">Sumairah Rahman.</h2>`,
  },
  {
    at: 11, b: 'navy', c: 'ivory', a: 'blue',
    html: `<div class="sr-stack">${['I think.', 'I build.', 'I create.', 'I care.'].map((x,i)=>`<h2>${reveal(x,i*.38)}</h2>`).join('')}</div>`,
  },
  {
    at: 14, b: 'yellow', c: 'brown', a: 'navy',
    html: `<h2>${reveal('Also, I bake.')}${reveal('<em>Crochet. Paint. Read.</em>',.35)}</h2>${line('Apparently, I can’t have just one hobby.',.75)}${doodles}`,
  },
  {
    at: 17, b: 'green', c: 'ivory', a: 'yellow',
    html: `<p class="sr-kicker sr-slide">But what ties it all together?</p><h2>${reveal('<em class="sr-accent">Curiosity.</em>',.25)}${reveal('<em class="sr-accent">And care.</em>',.8)}</h2>`,
  },
  {
    at: 20, b: 'navy', c: 'ivory', a: 'blue',
    html: `<div class="sr-tabs" aria-hidden="true">${Array.from({length:11},(_,i)=>`<i style="--d:${i*.065}s"></i>`).join('')}</div><h2>${reveal('One person.')}${reveal('<span class=sr-morph>Multiple interests.</span>',.35)}</h2>${line('Far too many open tabs.',.8, 'sr-side-note')}`,
  },
  {
    at: 23, b: 'ivory', c: 'navy', a: 'brown',
    html: `<p class="sr-kicker sr-slide">ONE PERSON. THREE WORLDS.</p><h2>${reveal('<em>Go on,</em>')}${reveal('get to know me.',.4)}</h2><div class="sr-folder-cast" aria-hidden="true"><span class="folder thinker"></span><span class="folder builder"></span><span class="folder human"></span></div>`,
  },
];

const dialog = document.querySelector('#portfolio-intro');
const player = dialog.querySelector('.sr-intro');
const scene = document.querySelector('#intro-scene');
const progress = document.querySelector('#intro-progress');
const counter = document.querySelector('#sr-counter');
const pause = document.querySelector('#intro-pause');
const skip = document.querySelector('#intro-skip');
const mute = document.querySelector('#intro-sound');
const desktop = document.querySelector('#desktop');

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
const duration = Number(progress.max);
const handoffAt = duration - .65;

let audio;
let soundtrack;
let source;
let output;
let muted = false;
let elapsed = 0;
let lastTime = null;
let frame;
let sceneIndex = -1;
let paused = false;

function stopAudio() {
  if (!source) return;
  source.stop();
  source.disconnect();
  source = null;
}

function synchronizeAudio() {
  if (!dialog.open || paused || document.hidden) {
    stopAudio();
    return;
  }
  if (source || !soundtrack || audio?.state !== 'running' || elapsed >= duration) return;

  source = audio.createBufferSource();
  source.buffer = soundtrack;
  source.connect(output);
  source.start(0, elapsed);
}

function unlockAudio() {
  if (!dialog.open || muted || !AudioEngine) return;
  try {
    if (!audio) {
      audio = new AudioEngine();
      output = audio.createGain();
      output.gain.value = 1;
      output.connect(audio.destination);
      audio.addEventListener('statechange', synchronizeAudio);
    }
    if (audio.state === 'running') synchronizeAudio();
    else audio.resume().then(synchronizeAudio).catch(() => {});
  } catch {
    mute.hidden = true;
  }
}

function show(index) {
  sceneIndex = index;
  const { b, c, a, html } = scenes[index];
  player.style.setProperty('--bg', colors[b]);
  player.style.setProperty('--fg', colors[c]);
  player.style.setProperty('--accent', colors[a]);
  scene.innerHTML = `<div class="sr-scene">${html}</div>`;
  counter.textContent = `${index + 1} / ${scenes.length}`;
}

function finish(moveFocus = true) {
  if (!dialog.open) return;
  cancelAnimationFrame(frame);
  stopAudio();
  document.documentElement.classList.remove('intro-running');
  dialog.close();
  if (moveFocus) desktop.querySelector('.worlds a').focus({ preventScroll: true });
}

function tick(now) {
  if (lastTime !== null) elapsed += (now - lastTime) / 1000;
  lastTime = now;
  if (elapsed >= duration) {
    finish();
    return;
  }
  if (elapsed >= handoffAt) player.classList.add('sr-handoff');
  let index = sceneIndex;
  while (scenes[index + 1]?.at <= elapsed) index++;
  if (index !== sceneIndex) show(index);
  progress.value = elapsed;
  frame = requestAnimationFrame(tick);
}

function syncPlayback() {
  cancelAnimationFrame(frame);
  lastTime = null;
  const stopped = paused || document.hidden;
  player.classList.toggle('sr-paused', stopped);
  synchronizeAudio();
  if (dialog.open && !stopped) frame = requestAnimationFrame(tick);
}

function shouldAutoplay() {
  const navigation = performance.getEntriesByType('navigation')[0];
  if (reducedMotion.matches || navigation?.type === 'back_forward') return false;
  if (navigation?.type === 'reload' || !document.referrer) return true;
  const referrer = new URL(document.referrer);
  return referrer.origin !== location.origin || referrer.pathname === location.pathname;
}

function startIntro() {
  if (!shouldAutoplay() || typeof dialog.showModal !== 'function') return;
  show(0);
  document.documentElement.classList.add('intro-running');
  dialog.showModal();
  mute.hidden = !AudioEngine;
  if (AudioEngine) {
    unlockAudio();
    Promise.resolve().then(() => renderIntroScore(duration)).then(buffer => {
      soundtrack = buffer;
      synchronizeAudio();
    }).catch(() => {
      mute.hidden = true;
    });
  }
  syncPlayback();
}

pause.addEventListener('click', () => {
  paused = !paused;
  pause.textContent = paused ? 'Resume' : 'Pause';
  syncPlayback();
});
mute.addEventListener('click', () => {
  muted = !muted;
  mute.setAttribute('aria-pressed', String(muted));
  if (output) output.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, .012);
  if (!muted) unlockAudio();
});
skip.addEventListener('click', () => finish());
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  finish();
});
dialog.addEventListener('click', event => {
  // Operating skip or mute should never initiate audible playback.
  if (event.target.closest('#intro-skip, #intro-sound')) return;
  if (event.isTrusted) unlockAudio();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape' || event.target.closest('#intro-skip, #intro-sound') && ['Enter', ' '].includes(event.key)) return;
  if (event.isTrusted) unlockAudio();
});
window.addEventListener('pagehide', () => finish(false));
document.addEventListener('visibilitychange', syncPlayback);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) finish();
});
startIntro();
