/* Pages built from window.CATALOG: the home list, and the lecture header of every simulation page. */
(function () {
  const BASE = document.currentScript.src.replace(/[^/]*$/, '');   // the shared/ folder
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  // an English course (dir ltr) speaks English on the home page and in its header
  const nSims = (n, en) => en ? n + (n === 1 ? ' simulation' : ' simulations') : n + (n === 1 ? ' סימולציה' : ' סימולציות');
  const lectures = c => c.groups.filter(g => g.sims.length);

  // ?nocount in the address: this visit is not counted, also on the next pages opened in the same tab
  // (kept in sessionStorage until the tab is closed). Read here, before the home page may redirect to a lecture.
  let noCount = new URLSearchParams(location.search).has('nocount');
  try { if (noCount) sessionStorage.setItem('nocount', '1'); else noCount = sessionStorage.getItem('nocount') === '1'; } catch (e) { /* storage blocked */ }

  // Home: every course with its lectures/units; each lecture links straight to its page (its first simulation).
  // index.html#em-lecture-03 also opens that lecture, so a lecture can be linked from outside.
  window.renderHome = function (el) {
    const hash = location.hash.slice(1);
    for (const c of window.CATALOG.courses) for (const g of lectures(c)) {
      if (hash === c.slug + '-' + g.id) { location.replace(c.slug + '/' + g.sims[0].file); return; }
    }
    el.innerHTML = window.CATALOG.courses.map(c => {
      const head = '<h2 class="course-h" dir="' + c.dir + '">' + esc(c.title) +
        (c.number ? ' <span class="meta">' + c.number + '</span>' : '') + '</h2>';
      const gs = lectures(c), en = c.dir === 'ltr';
      if (!gs.length) return '<section class="course-row soon" id="' + c.slug + '">' + head + '<div class="meta">' + (en ? 'Coming soon' : 'בקרוב') + '</div></section>';
      return '<section class="course-row" id="' + c.slug + '" dir="' + c.dir + '">' + head + '<ul class="lectures">' + gs.map(g =>
        '<li><a href="' + c.slug + '/' + esc(g.sims[0].file) + '"><span>' + esc(g.title) + '</span><span class="meta">' +
        nSims(g.sims.length, en) + '</span></a></li>').join('') + '</ul></section>';
    }).join('');
  };

  function undoRestore() {
    // On a reload the browser may put back the controls' last values (form restoration) while the page's code starts from
    // its own defaults: a slider at 0 next to "2". Put back the HTML defaults, let the page's code follow, and ask the
    // browser not to do it again (autocomplete off).
    const sane = el => { const t = document.createElement('input'); t.type = el.type; ['min', 'max', 'step'].forEach(a => { if (el.hasAttribute(a)) t.setAttribute(a, el.getAttribute(a)); }); t.value = el.defaultValue; return t.value; };
    const ctls = [...document.querySelectorAll('input, select')].filter(el => !el.hasAttribute('data-sim-picker'));
    const restored = ctls.filter(el => el.tagName === 'INPUT' &&
      (el.type === 'checkbox' || el.type === 'radio' ? el.checked !== el.defaultChecked : el.value !== sane(el)));
    ctls.forEach(el => { el.autocomplete = 'off'; });
    restored.forEach(el => { if (el.type === 'checkbox' || el.type === 'radio') el.checked = el.defaultChecked; else el.value = el.defaultValue; });
    restored.forEach(el => {
      if (el.type === 'radio' && !el.checked) return;
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  // Simulation page: the header shows the lecture as the title and a drop-down list of its simulations.
  // Markup: <h1 data-lecture-title>, <select data-sim-picker>, <a data-course-link>.
  function initSimHeader() {
    const pick = document.querySelector('[data-sim-picker]');
    if (!pick) return;
    undoRestore();   // first: the reset button keeps the values it finds
    if (!window.CATALOG) return;
    const path = decodeURIComponent(location.pathname).replace(/\\/g, '/');
    let found = null;
    for (const c of window.CATALOG.courses) for (const g of c.groups) for (const s of g.sims) {
      if (path.endsWith('/' + c.slug + '/' + s.file)) found = { c, g, s };
    }
    if (!found) return;
    const { c, g, s } = found, depth = s.file.split('/').length; // how far this file is below the course folder
    const toCourse = '../'.repeat(depth - 1), toRoot = '../'.repeat(depth);
    document.querySelectorAll('[data-lecture-title]').forEach(h => { h.textContent = g.title; });
    document.querySelectorAll('[data-course-link]').forEach(a => { a.textContent = c.title; a.href = toRoot + 'index.html#' + c.slug; });
    document.title = s.title + ' · ' + g.title;
    pick.innerHTML = g.sims.map(x => '<option value="' + esc(toCourse + x.file) + '"' + (x === s ? ' selected' : '') + '>' + esc(x.title) + '</option>').join('');
    pick.addEventListener('change', () => { location.href = pick.value; });
    // reset every parameter of the simulation in place (no reload: a reload blanks the page and makes it jump).
    // The controls' starting values are kept now, after the page's own script has run; the reset puts back each
    // one that changed, fires its events so the page's code follows, then runs the page's Sim.onReset hooks.
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn reset-btn';
    // the word, then (to its left in RTL, its right in LTR) a circular arrow with its head at the top
    const en = document.documentElement.lang === 'en';
    reset.innerHTML = '<span>' + (en ? 'Reset' : 'איפוס') + '</span><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" ' +
      'stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v4h4"/></svg>';
    reset.title = en ? 'Every parameter goes back to its starting value' : 'כל הפרמטרים חוזרים לערכי ההתחלה';
    reset.setAttribute('aria-label', en ? 'Reset all parameters' : 'איפוס כל הפרמטרים');
    const ctls = [...document.querySelectorAll('input, select')].filter(el => el !== pick);
    const lim = el => el.min + '/' + el.max + '/' + el.step;   // a slider's range, in case a page moves it
    const start = ctls.map(el => ({ el, value: el.value, checked: el.checked, lim: lim(el) }));
    const toggles = [...document.querySelectorAll('button[aria-pressed]')].map(b => ({ b, pressed: b.getAttribute('aria-pressed') }));
    reset.addEventListener('click', () => {
      const changed = start.filter(o => o.el.value !== o.value || o.el.checked !== o.checked || lim(o.el) !== o.lim);
      // all values first, then the events; twice, since one control's code may clamp another's value
      // (ρ inside the ball depends on z; a slider moved before the mode is back follows the old mode)
      for (let pass = 0; pass < 2; pass++) {
        const put = o => {
          if (o.el.type === 'range') [o.el.min, o.el.max, o.el.step] = o.lim.split('/');
          o.el.value = o.value; o.el.checked = o.checked;
        };
        changed.forEach(put);
        changed.forEach(o => {
          if (o.el.type === 'radio' && !o.checked) return;                         // a radio group speaks through its checked one
          put(o);                                                                  // again: an earlier control's code may have moved it
          o.el.dispatchEvent(new Event('input', { bubbles: true }));
          o.el.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
      toggles.forEach(t => { if (t.b.getAttribute('aria-pressed') !== t.pressed) t.b.click(); });   // e.g. back from the 3D view
      if (window.Sim && Sim.runResetHooks) Sim.runResetHooks();
      if (document.activeElement && document.activeElement !== reset) document.activeElement.blur();
    });
    pick.after(reset);
  }
  // The menu of the whole site, at the top of every page. This script sits in <site>/simulations/shared/.
  const SITE = new URL('../../', BASE).href;
  const inSite = path => SITE + path + (location.protocol === 'file:' ? 'index.html' : '');
  function addMenu() {
    // in English and left to right on every page, also the Hebrew ones, so it stays put when moving between pages
    const items = [['', 'Bio'], ['publications/', 'Publications'], ['teaching/', 'Teaching'], ['simulations/', 'Simulations'], ['extras/', 'Extras']];
    const here = location.href.slice(SITE.length).split(/[?#]/)[0].replace(/index\.html$/, '');
    const nav = document.createElement('nav');
    nav.className = 'site-nav'; nav.dir = 'ltr'; nav.lang = 'en';
    nav.setAttribute('aria-label', 'Site menu');
    const links = items.map(([path, name]) => '<a href="' + inSite(path) + '"' +
      ((path ? here.startsWith(path) : here === '') ? ' aria-current="' + (here === path ? 'page' : 'true') + '"' : '') + '>' + name + '</a>');
    nav.innerHTML = links.join('');
    const sw = document.querySelector('.theme-switch');   // the page's light/dark switch becomes a moon / sun icon that closes the menu
    if (sw) {
      const svg = (cls, d) => '<svg class="' + cls + '" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
      sw.innerHTML = svg('moon', '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>') +
        svg('sun', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>');
      nav.append(sw);
    }
    (document.querySelector('.screen') || document.body).prepend(nav);   // inside .screen: menu + simulation fill one screen
  }
  // Footer on every page: whose site it is, the email and the home page (Guy asked for it, 2026-12-07)
  function addFooter() {
    if (document.querySelector('.site-foot')) return;
    const en = document.documentElement.lang === 'en';
    const f = document.createElement('footer');
    f.className = 'site-foot';
    f.innerHTML = (en ? 'Guy Amit' : 'גיא עמית') +
      ' · <a href="mailto:guyam@openu.ac.il" dir="ltr">guyam@openu.ac.il</a>' +
      ' · <a href="' + inSite('') + '" dir="ltr">Homepage</a>' +
      ' · <a href="https://scholar.google.com/citations?user=gQhPmvoAAAAJ&amp;hl=en" target="_blank" rel="noopener" dir="ltr">Google Scholar</a>';
    document.body.appendChild(f);
  }
  // Review notes (key N) only on a local copy of the site; the public site never loads them
  function addNotes() {
    if (location.protocol !== 'file:' && !['localhost', '127.0.0.1'].includes(location.hostname)) return;
    const s = document.createElement('script');
    s.src = BASE + 'notes.js';
    document.body.appendChild(s);
  }
  // Visit counter for Guy (guy531.goatcounter.com, 2026-12-13): no cookies, and nothing is shown on the page.
  // Only on the public site, so local work is not counted; and not after ?nocount (above).
  function addCounter() {
    if (location.protocol !== 'https:' || noCount) return;   // https = the public site, under any domain
    const s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = 'https://guy531.goatcounter.com/count';
    document.body.appendChild(s);
  }
  // Faster clicks (Guy, 2026-12-21: the site felt "heavy"): a page of the site is fetched while the mouse rests on its link
  // (or the finger touches it), so it is usually there by the click. Only the HTML is fetched: no script runs, nothing is counted.
  const PAGES = ['/', '/*/', '/*.html'];   // pages only: never the PDFs (the lecture notes are 12 MB)
  function addPrefetch() {
    if (location.protocol === 'file:') return;
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {   // Chrome, Edge
      const s = document.createElement('script');
      s.type = 'speculationrules';
      s.textContent = JSON.stringify({ prefetch: [{ where: { href_matches: PAGES }, eagerness: 'moderate' }] });
      document.head.append(s);
      return;
    }
    const done = new Set();   // other browsers: a prefetch hint on the first hover or touch
    const hint = e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.origin !== location.origin || !/(\/|\.html)$/.test(a.pathname) || a.href.split('#')[0] === location.href.split('#')[0] || done.has(a.href)) return;
      done.add(a.href);
      const l = document.createElement('link');
      l.rel = 'prefetch'; l.href = a.href;
      document.head.append(l);
    };
    document.addEventListener('pointerover', hint, { passive: true });
    document.addEventListener('touchstart', hint, { passive: true });
  }
  function init() { addMenu(); initSimHeader(); addFooter(); addNotes(); addCounter(); addPrefetch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
