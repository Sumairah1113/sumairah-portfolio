(() => {
  try {
    const key = 'portfolio-folder-arrival';
    if (sessionStorage.getItem(key) !== location.pathname) return;
    sessionStorage.removeItem(key);
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation?.type !== 'navigate' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('folder-arriving');
    addEventListener('pageshow', () => {
      setTimeout(() => document.documentElement.classList.remove('folder-arriving'), 420);
    }, { once: true });
  } catch { /* Direct routes and history work without a transition marker. */ }
})();
