// The site's own pages: the light/dark switch and the visit counter. The saved theme is set in each page's <head>.
(function () {
  const root = document.documentElement, btn = document.querySelector('.site-nav button');
  const show = () => btn.setAttribute('aria-checked', root.dataset.theme === 'dark');
  show();
  btn.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.style.colorScheme = root.dataset.theme;
    try { localStorage.setItem('sims-theme', root.dataset.theme); } catch (e) { /* private mode */ }
    show();
  };
  // Visit counter for Guy (GoatCounter, no cookies): only on the public site; ?nocount skips every visit in this tab.
  let skip = new URLSearchParams(location.search).has('nocount');
  try { if (skip) sessionStorage.setItem('nocount', '1'); else skip = sessionStorage.getItem('nocount') === '1'; } catch (e) { /* storage blocked */ }
  if (location.protocol === 'https:' && !skip) {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = 'https://guy531.goatcounter.com/count';
    document.head.append(s);
  }
})();
