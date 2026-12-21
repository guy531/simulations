// The site's own pages: the light/dark switch, the visit counter, and page changes without a reload.
// A click on a link to another site page (a folder URL on this site, e.g. ../teaching/) fetches that page and swaps
// the menu, <main> and the footer in place: no blank frame between pages (Firefox flashed black, Guy 2026-12-21).
// The back button works; any other link (a simulation, a PDF, another site) loads as usual. The theme is set in each page's <head>.
(function () {
  const root = document.documentElement;
  const show = () => document.querySelector('.site-nav button').setAttribute('aria-checked', root.dataset.theme === 'dark');
  show();

  // pages fetched once per visit: the menu's pages at once, other site pages when the mouse reaches their link
  const pages = new Map();
  const isSitePage = u => u.origin === location.origin && u.pathname.endsWith('/') && !u.search;
  const get = url => {
    url = url.split('#')[0];
    if (!pages.has(url)) pages.set(url, fetch(url).then(r => r.ok ? r.text() : Promise.reject(r.status))
      .catch(err => { pages.delete(url); throw err; }));
    return pages.get(url);
  };
  document.querySelectorAll('.site-nav a').forEach(a => get(a.href).catch(() => {}));
  document.addEventListener('pointerover', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && isSitePage(new URL(a.href))) get(a.href).catch(() => {});
  });

  let shown = location.pathname, last = 0;
  async function go(url, push) {
    const mine = ++last;
    let doc;
    try { doc = new DOMParser().parseFromString(await get(url), 'text/html'); } catch (e) { location.href = url; return; }
    if (mine !== last) return;                                                           // a later click won
    if (!doc.querySelector('script[src$="site.js"]')) { location.href = url; return; }   // not one of these pages
    if (push) { history.replaceState({ y: scrollY }, ''); history.pushState(null, '', url); }
    shown = location.pathname;
    document.title = doc.title;
    for (const sel of ['.site-nav', 'main', 'footer']) document.querySelector(sel).replaceWith(document.adoptNode(doc.querySelector(sel)));
    show();
    const id = decodeURIComponent(location.hash.slice(1)), target = id && document.getElementById(id);
    if (target) target.scrollIntoView(); else scrollTo(0, push ? 0 : (history.state && history.state.y) || 0);
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: location.pathname });
  }
  history.scrollRestoration = 'manual';
  addEventListener('popstate', () => {
    if (location.pathname !== shown) return go(location.href, false);
    const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));   // a jump within this page
    if (t) t.scrollIntoView(); else scrollTo(0, (history.state && history.state.y) || 0);
  });

  document.addEventListener('click', e => {
    if (e.target.closest('.site-nav button')) {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.style.colorScheme = root.dataset.theme;
      try { localStorage.setItem('sims-theme', root.dataset.theme); } catch (err) { /* private mode */ }
      show();
      return;
    }
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href);
    if (!isSitePage(u) || (u.pathname === location.pathname && u.hash)) return;   // other links, and jumps within this page
    e.preventDefault();
    go(u.href, true);
  });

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
