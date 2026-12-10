(() => {
  // The semantic page remains at its public URL and needs no script to be read.
  if (window.top !== window || !location.protocol.startsWith('http')) return;
  const desktop = new URL('../', document.currentScript.src);
  desktop.searchParams.set('desktop', location.pathname + location.search + location.hash);
  const scroll = history.state?.portfolioScroll;
  if (Number.isFinite(scroll) && scroll > 0) desktop.searchParams.set('scroll', String(scroll));
  location.replace(desktop);
})();
