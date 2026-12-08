(() => {
  const worlds = document.querySelector('.desktop-main .worlds');
  if (!worlds) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const muteKey = 'portfolio-navigation-muted';
  const arrivalKey = 'portfolio-folder-arrival';
  const themes = { thinker: '#101d38', builder: '#193f35', human: '#51382d' };
  let active;
  let navigationAudio;

  const mascotLayer = document.querySelector('.folder-mascots');
  const mascots = new Map(Object.entries({ left: -10, top: 180, right: 10, bottom: -8 })
    .map(([edge, degrees]) => {
      const element = document.createElement('div');
      element.className = 'folder-mascot';
      element.dataset.edge = edge;
      element.innerHTML = `<div class="folder-mascot-motion"><svg viewBox="187 113 432 205" focusable="false">
        <g transform="rotate(${degrees} 403 215.5)">
          <g class="folder-mascot-outlines"></g>
          <g class="folder-mascot-pupils"></g>
        </g>
      </svg></div>`;
      mascotLayer.append(element);
      return [edge, { element, degrees, pupils: element.querySelector('.folder-mascot-pupils') }];
    }));

  // Import the original geometry directly so symbol viewports cannot offset it.
  fetch('assets/doodles/suspicious-eyes.svg')
    .then(response => {
      if (!response.ok) throw new Error(`Mascot artwork returned HTTP ${response.status}`);
      return response.text();
    })
    .then(source => {
      const artwork = new DOMParser().parseFromString(source, 'image/svg+xml');
      const outlines = artwork.querySelector('symbol#outlines');
      const eyes = artwork.querySelector('symbol#pupils');
      if (!outlines || !eyes) throw new Error('Mascot artwork is incomplete');
      for (const { element, pupils } of mascots.values()) {
        element.querySelector('.folder-mascot-outlines').append(...[...outlines.children].map(node => document.importNode(node, true)));
        pupils.append(...[...eyes.children].map(node => document.importNode(node, true)));
      }
    })
    .catch(error => console.warn('The desktop mascot could not be loaded.', error));

  const links = [...worlds.querySelectorAll('[data-world-folder]')];
  let pointerFolder;
  let focusedFolder;
  let peeking;
  let humanEdge = 'right';

  function aimMascot() {
    if (!peeking) return;
    const { element, degrees, pupils } = mascots.get(peeking.edge);
    const eyes = element.getBoundingClientRect();
    const target = peeking.link.querySelector('.folder').getBoundingClientRect();
    const dx = target.left + target.width / 2 - eyes.left - eyes.width / 2;
    const dy = target.top + target.height / 2 - eyes.top - eyes.height / 2;
    const angle = Math.atan2(dy, dx) - degrees * Math.PI / 180;
    // SVG user units keep the gaze consistent as the mascot scales.
    pupils.setAttribute('transform', `translate(${30 * Math.cos(angle)} ${22 * Math.sin(angle)})`);
  }

  function updateMascot() {
    const link = active ? null : pointerFolder || focusedFolder;
    for (const folder of links) folder.classList.toggle('folder-keyboard', folder === focusedFolder && folder === link);
    if (peeking?.link === link) return;
    if (peeking) {
      mascots.get(peeking.edge).element.classList.remove('is-peeking');
      if (peeking.link === links[2]) humanEdge = peeking.edge === 'right' ? 'bottom' : 'right';
      peeking = undefined;
    }
    if (!link) return;
    const edge = link === links[0] ? 'left' : link === links[1] ? 'top' : humanEdge;
    peeking = { link, edge };
    aimMascot();
    mascots.get(edge).element.classList.add('is-peeking');
  }

  for (const link of links) {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      focusedFolder = undefined;
      pointerFolder = link;
      updateMascot();
    });
    function pointerLeft() {
      if (pointerFolder === link) pointerFolder = undefined;
      updateMascot();
    }
    link.addEventListener('pointerleave', pointerLeft);
    link.addEventListener('pointercancel', pointerLeft);
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) focusedFolder = link;
      updateMascot();
    });
    link.addEventListener('blur', () => {
      if (focusedFolder === link) focusedFolder = undefined;
      updateMascot();
    });
  }
  // The film hands focus to the first folder. Resume pointer behavior as soon
  // as someone moves the pointer, and keyboard behavior on keyboard input.
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !focusedFolder) return;
    focusedFolder = undefined;
    updateMascot();
  }, { passive: true });
  worlds.addEventListener('keydown', event => {
    if (!links.includes(event.target) || !event.target.matches(':focus-visible')) return;
    focusedFolder = event.target;
    pointerFolder = undefined;
    updateMascot();
  });
  window.addEventListener('resize', aimMascot);

  function store(key, value) {
    try { sessionStorage.setItem(key, value); } catch { /* Links work without storage. */ }
  }

  function soundIsMuted() {
    if (typeof muted !== 'undefined' && muted) return true;
    try { return sessionStorage.getItem(muteKey) === 'true'; } catch { return false; }
  }

  document.querySelector('#intro-sound')?.addEventListener('click', () => {
    if (typeof muted !== 'undefined') store(muteKey, String(muted));
  });

  function playPaper(x) {
    if (soundIsMuted()) return;
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    try {
      const ctx = typeof audio !== 'undefined' && audio?.state === 'running'
        ? audio
        : (navigationAudio ||= new Engine());
      const job = active;

      function schedulePaper() {
        if (active !== job || soundIsMuted()) return;
        const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .36), ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        const pan = ctx.createStereoPanner?.();
        if (pan) {
          pan.pan.value = Math.max(-.5, Math.min(.5, x / innerWidth - .5));
          pan.connect(ctx.destination);
        }
        const now = ctx.currentTime;
        for (const [delay, length, level, frequency, end, attack] of [
          [0, .11, .075, 690, 230, .009],
          [.11, .13, .093, 3100, 1200, .012],
          [.34, .31, .064, 570, 3550, .15],
        ]) {
          const start = now + delay;
          const source = ctx.createBufferSource();
          const filter = ctx.createBiquadFilter();
          const envelope = ctx.createGain();
          source.buffer = noise;
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(frequency, start);
          filter.frequency.exponentialRampToValueAtTime(end, start + length);
          envelope.gain.setValueAtTime(.0001, start);
          envelope.gain.linearRampToValueAtTime(level, start + attack);
          envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
          source.connect(filter).connect(envelope).connect(pan || ctx.destination);
          source.start(start, 0, length);
          source.addEventListener('ended', () => {
            source.disconnect();
            filter.disconnect();
            envelope.disconnect();
          }, { once: true });
        }
        if (pan) setTimeout(() => pan.disconnect(), 720);
      }

      if (ctx.state === 'running') schedulePaper();
      // Resume in the original click while the browser grants user activation.
      else ctx.resume().then(schedulePaper).catch(() => {});
    } catch { /* A browser can decline audio while navigation continues. */ }
  }

  function reset() {
    if (!active) return;
    clearTimeout(active.releaseTimer);
    clearTimeout(active.fallbackTimer);
    active.layer?.remove();
    active.link.classList.remove('folder-opening', 'folder-released');
    active = undefined;
  }

  function open(link) {
    const folder = link.querySelector('.folder');
    const theme = Object.keys(themes).find(name => folder.classList.contains(name));
    if (!theme) {
      location.assign(link.href);
      return;
    }
    const job = { link };
    active = job;
    updateMascot();
    link.classList.add('folder-opening');
    const rect = folder.getBoundingClientRect();
    playPaper(rect.left + rect.width / 2);

    const navigate = () => {
      if (active !== job || job.leaving) return;
      job.leaving = true;
      clearTimeout(job.fallbackTimer);
      const target = new URL(link.href);
      store(arrivalKey, target.pathname);
      location.assign(target.href);
    };

    job.releaseTimer = setTimeout(() => {
      if (active !== job) return;
      const layer = document.createElement('div');
      layer.className = 'folder-flight';
      layer.setAttribute('aria-hidden', 'true');
      job.layer = layer;
      document.body.append(layer);
      const viewportW = layer.clientWidth;
      const viewportH = layer.clientHeight;
      const papers = [...folder.querySelectorAll('.folder-paper')];
      let leadAnimation;

      papers.forEach((paper, i) => {
        const origin = paper.getBoundingClientRect();
        const copy = paper.cloneNode(true);
        Object.assign(copy.style, {
          left: origin.left + 'px', top: origin.top + 'px',
          width: origin.width + 'px', height: origin.height + 'px',
          fontSize: getComputedStyle(paper).fontSize,
        });
        layer.append(copy);
        const lead = i === 1;
        copy.style.zIndex = lead ? '2' : '1';
        const shift = (i - 1) * Math.min(78, viewportW * .17);
        if (!lead) {
          copy.animate([
            { transform: 'none', opacity: 1 },
            { transform: `translate(${shift}px,-44px) rotate(${i < 1 ? -18 : 18}deg) scale(1.5)`, opacity: .94, offset: .45 },
            { transform: `translate(${shift * 1.8}px,-100px) scale(1.85)`, opacity: 0 },
          ], { duration: 540, easing: 'ease-out', fill: 'forwards' });
          return;
        }

        copy.firstElementChild.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 150, delay: 145, fill: 'forwards',
        });
        leadAnimation = copy.animate([
          { transform: 'none', background: '#faf6ed', borderRadius: '.21rem', easing: 'cubic-bezier(.22,.74,.35,1)' },
          { transform: 'translate(0,-48px) scale(1.42)', background: '#faf6ed', offset: .36, easing: 'cubic-bezier(.38,.09,.3,1)' },
          { transform: `translate(${-origin.left - 2}px,${-origin.top - 2}px) scale(${(viewportW + 4) / origin.width},${(viewportH + 4) / origin.height})`,
            background: themes[theme], borderRadius: 0, borderColor: 'transparent', boxShadow: 'none' },
        ], { duration: 650, fill: 'forwards' });
      });
      link.classList.add('folder-released');
      leadAnimation?.finished.then(navigate, navigate);
    }, 105);
    job.fallbackTimer = setTimeout(navigate, 900);
  }

  worlds.addEventListener('click', event => {
    const link = event.target.closest('a[data-world-folder]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        (link.target && link.target !== '_self') || motion.matches || !Element.prototype.animate) return;
    event.preventDefault();
    if (!active) open(link);
  });

  window.addEventListener('pagehide', () => {
    pointerFolder = focusedFolder = undefined;
    updateMascot();
    reset();
  });
  window.addEventListener('pageshow', reset);
})();
