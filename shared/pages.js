/* Pages built from window.CATALOG: the home list, and the lecture header of every simulation page. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const nSims = n => n + (n === 1 ? ' סימולציה' : ' סימולציות');
  const lectures = c => c.groups.filter(g => g.sims.length);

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
      const gs = lectures(c);
      if (!gs.length) return '<section class="course-row soon" id="' + c.slug + '">' + head + '<div class="meta">בקרוב</div></section>';
      return '<section class="course-row" id="' + c.slug + '">' + head + '<ul class="lectures">' + gs.map(g =>
        '<li><a href="' + c.slug + '/' + esc(g.sims[0].file) + '"><span>' + esc(g.title) + '</span><span class="meta">' +
        nSims(g.sims.length) + '</span></a></li>').join('') + '</ul></section>';
    }).join('');
  };

  // Simulation page: the header shows the lecture as the title and a drop-down list of its simulations.
  // Markup: <h1 data-lecture-title>, <select data-sim-picker>, <a data-course-link>.
  function initSimHeader() {
    const pick = document.querySelector('[data-sim-picker]');
    if (!pick || !window.CATALOG) return;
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
    // reset every parameter of the simulation: load the page afresh. A navigation, not reload(): on reload some
    // browsers (Firefox) put back the sliders' last positions.
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'btn reset-btn';
    // the word, then (to its left, in RTL) a circular arrow with its head at the top
    reset.innerHTML = '<span>איפוס</span><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" ' +
      'stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v4h4"/></svg>';
    reset.title = 'כל הפרמטרים חוזרים לערכי ההתחלה'; reset.setAttribute('aria-label', 'איפוס כל הפרמטרים');
    reset.addEventListener('click', () => { location.replace(location.pathname + location.search); });
    pick.after(reset);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSimHeader); else initSimHeader();
})();
