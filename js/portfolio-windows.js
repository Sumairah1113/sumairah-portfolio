(() => {
  const home = new URL('../', document.currentScript.src);
  const root = document.querySelector('#windows');
  const template = document.querySelector('#window-template');
  const dock = document.querySelector('.portfolio-apps');
  const underlay = document.querySelectorAll('.desktop-main, .memory-wallpaper');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const apps = new Map([
    ['academic', { title: 'The Thinker', color: '#304e80', icon: 'M4 6h6l2 2h8v11H4z M8 12h8m-8 3h6' }],
    ['professional', { title: 'The Builder', color: '#25534a', icon: 'M8 7l-4 5 4 5m8-10 4 5-4 5m-3-12-2 14' }],
    ['about', { title: 'The Human', color: '#654637', icon: 'M12 19l-7-6c-5-5 3-10 7-4 4-6 12-1 7 4z' }],
  ]);
  const caseStudies = new Set(['iris', 'mind-the-gap', 'bottoms-up', 'nutricart-ai', 'intervals', 'spotify-ish']);
  const windows = new Map();
  let active;

  const base = document.createElement('base');
  base.href = home.href;
  document.head.prepend(base);

  const metaSelectors = [
    'link[rel="canonical"]', 'meta[name="description"]', 'meta[name="theme-color"]',
    'meta[property^="og:"]', 'meta[name^="twitter:"]', 'meta[property^="twitter:"]',
  ].join(',');
  const homeMeta = [...document.head.querySelectorAll(metaSelectors)].map(node => node.cloneNode(true));
  const homeTitle = document.title;

  function metadata(doc) {
    const tags = doc ? [...doc.head.querySelectorAll(metaSelectors)] : homeMeta;
    for (const node of document.head.querySelectorAll(metaSelectors)) node.remove();
    document.head.append(...tags.map(node => node.cloneNode(true)));
    document.title = doc?.title || homeTitle;
  }

  function routeFor(url) {
    if (url.origin !== home.origin || !url.pathname.startsWith(home.pathname)) return;
    const path = url.pathname.slice(home.pathname.length).replace(/(?:^|\/)index\.html$/, '').replace(/\/$/, '');
    const [app, section, project, extra] = path.split('/');
    if (!app) return { app: '', url };
    if (!apps.has(app) || (section && (app !== 'academic' || section !== 'research' || !caseStudies.has(project) || extra))) return;
    return { app, url };
  }

  function normalClick(event, anchor) {
    return anchor && !event.defaultPrevented && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
      !anchor.hasAttribute('download') && (!anchor.target || anchor.target === '_self');
  }

  function refreshDock() {
    dock.hidden = windows.size === 0;
    for (const [id, app] of apps) {
      app.button.toggleAttribute('data-running', windows.has(id));
      app.button.setAttribute('aria-pressed', String(active?.id === id));
      app.button.setAttribute('aria-label', windows.has(id) && active?.id !== id ? `Restore ${app.title}` : `Open ${app.title}`);
    }
    for (const element of underlay) element.inert = !!active;
  }

  function setSuspended(state, suspended) {
    const doc = state.frame.contentDocument;
    if (!state.bound || doc !== state.bound) return;
    doc.documentElement.toggleAttribute('data-portfolio-suspended', suspended);
    doc.dispatchEvent(new Event('portfolio:visibility'));
  }

  function savePosition() {
    if (!active?.bound || active.bound !== active.frame.contentDocument) return;
    history.replaceState({ ...history.state, portfolioScroll: active.bound.scrollingElement.scrollTop }, '');
  }

  function revealDesktop(origin, { push = true, remove = false, animate = true } = {}) {
    if (push) savePosition();
    const previous = active;
    active = undefined;
    if (push && location.pathname !== home.pathname) history.pushState({ portfolio: true }, '', home);
    if (previous) {
      setSuspended(previous, true);
      previous.node.inert = true;
      if (remove) windows.delete(previous.id);
      const dismiss = () => {
        previous.node.classList.remove('is-dismissing');
        if (remove) previous.node.remove();
        else if (previous !== active) previous.node.hidden = true;
      };
      if (animate && !motion.matches) {
        previous.node.dataset.dismiss = remove ? 'close' : 'min';
        previous.node.classList.add('is-dismissing');
        clearTimeout(previous.dismissTimer);
        previous.dismissTimer = setTimeout(dismiss, 205);
      } else dismiss();
    }
    metadata();
    refreshDock();
    origin?.focus({ preventScroll: true });
  }

  function navigate(route, { origin, push = true, restore, anchorFocus = false } = {}) {
    if (!route.app) {
      revealDesktop(origin || apps.get(active?.id)?.folder);
      return;
    }
    if (push) savePosition();
    if (push && location.href !== route.url.href) history.pushState({ portfolio: true }, '', route.url);

    let state = windows.get(route.app);
    if (!state) {
      state = createWindow(route.app);
      windows.set(route.app, state);
    }
    const previous = active;
    if (previous && previous !== state) {
      setSuspended(previous, true);
      previous.node.hidden = true;
      previous.node.inert = true;
    }
    clearTimeout(state.dismissTimer);
    state.node.classList.remove('is-dismissing');
    active = state;
    state.node.hidden = false;
    state.node.inert = false;
    refreshDock();

    const old = state.url;
    const boundURL = state.bound && new URL(state.bound.URL);
    const sameDocument = boundURL && boundURL.pathname === route.url.pathname && boundURL.search === route.url.search;
    const unchanged = old?.href === route.url.href;
    state.url = route.url;
    state.pending = { restore, anchorFocus };
    if (state.bound && sameDocument) {
      metadata(state.bound);
      setSuspended(state, false);
      if (!unchanged || restore !== undefined || anchorFocus) syncPosition(state);
      else state.pending = undefined;
    } else if (!sameDocument || !state.bound) {
      state.frame.contentWindow.location.replace(route.url.href);
    }

    if (origin && !anchorFocus) state.node.focus({ preventScroll: true });
  }

  function syncPosition(state) {
    const { frame, bound, url, pending } = state;
    if (!pending) return;
    state.pending = undefined;
    const child = frame.contentWindow;
    if (child.location.href !== url.href) child.history.replaceState(null, '', url);
    if (Number.isFinite(pending.restore)) {
      child.scrollTo({ top: pending.restore, behavior: 'instant' });
      return;
    }
    if (!url.hash) {
      child.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    let id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
    const target = bound.getElementById(id);
    target?.scrollIntoView({ behavior: 'instant' });
    if (target && pending.anchorFocus) {
      if (!target.hasAttribute('tabindex') && target.tabIndex < 0) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }

  function bindFrame(state) {
    const doc = state.frame.contentDocument;
    const child = state.frame.contentWindow;
    if (!doc || !state.url || child.location.pathname !== state.url.pathname || child.location.search !== state.url.search || doc === state.bound) return;
    state.bound = doc;
    const label = doc.title.split(' | ')[0] || apps.get(state.id).title;
    state.node.querySelector('.window-title').textContent = label;
    state.node.setAttribute('aria-label', label);
    state.frame.title = label;

    const style = doc.createElement('style');
    style.textContent = `
      html { overscroll-behavior: contain; }
      html[data-portfolio-suspended] *, html[data-portfolio-suspended] *::before,
      html[data-portfolio-suspended] *::after { animation-play-state: paused !important; }
    `;
    doc.head.append(style);
    setSuspended(state, state !== active);
    if (state === active) metadata(doc);

    doc.addEventListener('click', event => {
      const anchor = event.target.closest('a[href]');
      if (!normalClick(event, anchor)) return;
      const route = routeFor(new URL(anchor.href));
      if (!route) {
        if (anchor.protocol === 'https:' || anchor.protocol === 'http:') {
          anchor.target = '_blank';
          anchor.relList.add('noopener');
        }
        return;
      }
      event.preventDefault();
      navigate(route, { origin: state.node, anchorFocus: !!route.url.hash });
    });

    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented && !doc.querySelector('dialog[open]')) {
        event.preventDefault();
        revealDesktop(apps.get(state.id).folder, { remove: true });
      }
    });

    let saveFrame;
    child.addEventListener('scroll', () => {
      if (saveFrame) return;
      saveFrame = requestAnimationFrame(() => {
        saveFrame = undefined;
        if (state === active && doc === state.bound && !state.pending) savePosition();
      });
    }, { passive: true });
    syncPosition(state);
  }

  function createWindow(id) {
    const app = apps.get(id);
    const node = template.content.firstElementChild.cloneNode(true);
    node.classList.add('portfolio-window');
    node.dataset.portfolioApp = id;
    node.querySelector('.window-title').textContent = app.title;
    node.setAttribute('aria-label', app.title);
    const frame = document.createElement('iframe');
    frame.title = app.title;
    node.querySelector('.window-body').replaceWith(frame);
    const state = { id, node, frame };
    frame.addEventListener('load', () => bindFrame(state));
    node.querySelector('[data-action="close"]').addEventListener('click', () => revealDesktop(app.folder, { remove: true }));
    node.querySelector('[data-action="min"]').addEventListener('click', () => revealDesktop(app.button));
    const maximize = node.querySelector('[data-action="max"]');
    maximize.setAttribute('aria-pressed', 'false');
    maximize.addEventListener('click', () => {
      const expanded = node.classList.toggle('is-max');
      maximize.setAttribute('aria-pressed', String(expanded));
      maximize.setAttribute('aria-label', expanded ? 'Restore window size' : 'Maximize window');
    });
    node.addEventListener('keydown', event => {
      if (event.key === 'Escape') revealDesktop(app.folder, { remove: true });
    });
    root.append(node);
    return state;
  }

  for (const [id, app] of apps) {
    app.folder = [...document.querySelectorAll('[data-world-folder]')].find(folder => routeFor(new URL(folder.href))?.app === id);
    const button = document.createElement('button');
    button.type = 'button';
    button.title = app.title;
    button.style.setProperty('--app-color', app.color);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${app.icon}" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    button.addEventListener('click', () => {
      const url = windows.get(id)?.url || new URL(app.folder.href);
      navigate({ app: id, url }, { origin: button });
    });
    app.button = button;
    dock.append(button);
  }

  document.addEventListener('portfolio:open', event => {
    const route = routeFor(event.detail.url);
    if (!route?.app) return;
    event.preventDefault();
    navigate(route, { origin: event.detail.origin });
  });
  document.querySelector('#desktop').addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!normalClick(event, anchor)) return;
    const route = routeFor(new URL(anchor.href));
    if (!route?.app) return;
    event.preventDefault();
    const menu = anchor.closest('details');
    if (menu) menu.open = false;
    navigate(route, { origin: anchor });
  });

  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', () => {
    const route = routeFor(new URL(location.href));
    if (route?.app) navigate(route, { push: false, restore: history.state?.portfolioScroll });
    else revealDesktop(apps.get(active?.id)?.folder, { push: false, animate: false });
  });
  window.addEventListener('pagehide', savePosition);

  const params = new URLSearchParams(location.search);
  const direct = params.get('desktop');
  if (direct) {
    const route = routeFor(new URL(direct, home));
    if (route?.app) {
      history.replaceState({ portfolio: true }, '', route.url);
      navigate(route, { push: false, restore: params.has('scroll') ? Number(params.get('scroll')) : undefined });
    } else history.replaceState(null, '', home);
  }
  refreshDock();
})();
