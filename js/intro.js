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
const localIntro = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  && new URLSearchParams(location.search).get('intro');
const preludeOnly = localIntro === 'prelude';
const duration = preludeOnly ? preludeDuration : Number(progress.max);
if (preludeOnly) progress.max = duration;
const handoffAt = duration - .66;
const replay = document.querySelector("#replay-intro");

let audio;
let soundtrack;
let source;
let output;
let scorePromise;
let sourceOffset = 0;
let sourceClock = 0;
let folderFlights = [];
let muted = false;
let elapsed = 0;
let lastTime = null;
let frame;
let sceneIndex = -1;
let paused = false;
let activePrelude;

function stopAudio() {
  if (!source) return;
  source.stop();
  source.disconnect();
  source = null;
}

function synchronizeAudio() {
  if (!dialog.open || paused || document.hidden || reducedMotion.matches) {
    stopAudio();
    return;
  }
  if (source || !soundtrack || audio?.state !== 'running' || elapsed >= duration) return;

  source = audio.createBufferSource();
  source.buffer = soundtrack;
  source.connect(output);
  sourceOffset = elapsed;
  sourceClock = audio.currentTime;
  source.start(0, sourceOffset);
}

function unlockAudio() {
  if (!dialog.open || muted || !AudioEngine || reducedMotion.matches) return;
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

function drawPrelude(time) {
  activePrelude?.draw(time);
  player.classList.toggle('sr-prelude-dark', time < preludeTiming.gaze[0][0]);
}

function closePrelude() {
  activePrelude?.close();
  activePrelude = null;
  player.classList.remove('sr-prelude-playing', 'sr-prelude-dark', 'sr-prelude-controls');
}

function show(index) {
  player.classList.toggle('sr-prelude-bridge', index === 1 && sceneIndex === 0);
  closePrelude();
  sceneIndex = index;
  const { theme: [b, c, a], name, html } = scenes[index];
  player.style.setProperty('--bg', colors[b]);
  player.style.setProperty('--fg', colors[c]);
  player.style.setProperty('--accent', colors[a]);
  scene.innerHTML = `<div class="sr-scene sr-${name}"${name === "worlds" ? "" : ' aria-hidden="true"'}>${html}</div>`;
  if (name === 'prelude') {
    player.classList.add('sr-prelude-playing', 'sr-prelude-dark');
    if (dialog.open) activePrelude = createPrelude(scene);
  }
  const mainIndex = Math.max(0, index);
  counter.textContent = preludeOnly ? 'Prelude' : `${mainIndex} / ${mainScenes.length}`;
}

function finish(moveFocus = true) {
  if (!dialog.open) return;
  cancelAnimationFrame(frame);
  stopAudio();
  closePrelude();
  document.documentElement.classList.remove('intro-running');
  folderFlights.forEach(({ icon, animation }) => {
    animation.cancel();
    icon.remove();
  });
  folderFlights = [];
  player.classList.remove('sr-handoff', 'sr-prelude-bridge');
  scene.hidden = false;
  progress.parentElement.hidden = false;
  mute.hidden = false;
  dialog.close();
  if (moveFocus) desktop.querySelector('.worlds a').focus({ preventScroll: true });
}

function handoff() {
  player.classList.add('sr-handoff');
  const targets = [...desktop.querySelectorAll('.worlds .folder')];
  scene.querySelectorAll('.sr-final-folders .folder').forEach((folder, index) => {
    if (typeof folder.animate !== 'function' || !targets[index]) return;
    const from = folder.getBoundingClientRect();
    const to = targets[index].getBoundingClientRect();
    const icon = folder.cloneNode();
    icon.classList.add('sr-flying-folder');
    Object.assign(icon.style, {
      left: from.left + 'px', top: from.top + 'px',
      width: from.width + 'px', height: from.height + 'px',
    });
    dialog.append(icon);
    folder.hidden = true;
    const animation = icon.animate([
      { transform: 'none', opacity: .7 },
      { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`, opacity: 1 },
    ], { duration: 650, easing: 'cubic-bezier(.24,.78,.25,1)', fill: 'forwards' });
    folderFlights.push({ icon, animation });
  });
}

function tick(now) {
  if (source && audio.state === 'running') {
    elapsed = Math.max(elapsed, sourceOffset + audio.currentTime - sourceClock);
  } else if (lastTime !== null) {
    elapsed += (now - lastTime) / 1000;
  }
  lastTime = now;
  if (elapsed >= duration) {
    finish();
    return;
  }
  let index = sceneIndex;
  while (scenes[index + 1]?.at <= elapsed) index++;
  if (index !== sceneIndex) {
    show(index);
    const lateness = (elapsed - scenes[index].at) * 1000;
    if (lateness > 0 && typeof scene.getAnimations === 'function') {
      for (const animation of scene.getAnimations({ subtree: true })) {
        animation.currentTime = lateness;
      }
    }
  }
  if (sceneIndex === 0) drawPrelude(elapsed);
  if (!preludeOnly && elapsed >= handoffAt && !player.classList.contains("sr-handoff")) handoff();
  progress.value = elapsed;
  frame = requestAnimationFrame(tick);
}

function syncPlayback() {
  cancelAnimationFrame(frame);
  lastTime = null;
  const stopped = paused || document.hidden;
  player.classList.toggle('sr-paused', stopped);
  folderFlights.forEach(({ animation }) => stopped ? animation.pause() : animation.play());
  synchronizeAudio();
  if (dialog.open && !stopped && !reducedMotion.matches) frame = requestAnimationFrame(tick);
}

function shouldAutoplay() {
  const navigation = performance.getEntriesByType('navigation')[0];
  if (reducedMotion.matches || navigation?.type === 'back_forward') return false;
  if (navigation?.type === 'reload' || !document.referrer) return true;
  const referrer = new URL(document.referrer);
  return referrer.origin !== location.origin || referrer.pathname === location.pathname;
}

function startIntro(manual = false) {
  if (dialog.open || (!manual && !shouldAutoplay()) || typeof dialog.showModal !== 'function') return;
  paused = false;
  elapsed = 0;
  progress.value = 0;
  pause.textContent = 'Pause';
  const still = reducedMotion.matches;
  show(still ? 1 : 0);
  scene.hidden = false;
  if (still) scene.firstElementChild.innerHTML = `<div class="sr-greeting"><h2 class="sr-giant">Hi.</h2>${wavingHand()}</div>`;
  progress.parentElement.hidden = still;
  mute.hidden = still || !AudioEngine;
  player.classList.toggle('sr-still', still);
  document.documentElement.classList.toggle('intro-running', !still);
  dialog.showModal();
  if (still) return;
  activePrelude = createPrelude(scene);
  drawPrelude(0);
  if (AudioEngine) {
    unlockAudio();
    scorePromise ||= Promise.resolve().then(() => renderIntroScore(duration));
    scorePromise.then(buffer => {
      soundtrack = buffer;
      synchronizeAudio();
    }).catch(() => {
      mute.hidden = true;
    });
  }
  syncPlayback();
}

replay.addEventListener('click', () => startIntro(true));
pause.addEventListener('click', () => {
  paused = !paused;
  pause.textContent = paused ? 'Resume' : 'Pause';
  syncPlayback();
});
mute.addEventListener('click', () => {
  muted = !muted;
  mute.setAttribute('aria-pressed', String(muted));
  mute.title = muted ? 'Changed your mind? Excellent.' : 'Silence me. Bold choice.';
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
  if (event.key === 'Tab' && activePrelude) player.classList.add('sr-prelude-controls');
  if (event.key === 'Escape' || event.target.closest('#intro-skip, #intro-sound') && ['Enter', ' '].includes(event.key)) return;
  if (event.isTrusted) unlockAudio();
});
window.addEventListener('pagehide', () => finish(false));
document.addEventListener('visibilitychange', syncPlayback);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) finish();
});
const localInspector = localIntro === 'inspect';
if (localInspector) {
  const inspector = document.createElement('script');
  inspector.src = 'js/intro-inspector.js';
  inspector.addEventListener('error', () => startIntro());
  document.head.append(inspector);
} else {
  startIntro();
}
