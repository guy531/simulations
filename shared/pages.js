/* Builds the home page from window.CATALOG. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  const simItems = (c, g) => '<ul class="simlist">' + g.sims.map(s =>
    '<li><a href="' + c.slug + '/' + esc(s.file) + '"><div class="t">' + esc(s.title) + '</div><div class="d">' + esc(s.desc) + '</div></a></li>').join('') + '</ul>';
  const nSims = n => n + (n === 1 ? ' סימולציה' : ' סימולציות');

  // Home: every course with its lectures/units; a lecture opens in place and shows its simulations.
  window.renderHome = function (el) {
    el.innerHTML = window.CATALOG.courses.map(c => {
      const groups = c.groups.filter(g => g.sims.length);
      const head = '<h2 class="course-h" dir="' + c.dir + '">' + esc(c.title) +
        (c.number ? ' <span class="meta">' + c.number + '</span>' : '') + '</h2>';
      if (!groups.length) return '<section class="course-row soon" id="' + c.slug + '">' + head + '<div class="meta">בקרוב</div></section>';
      return '<section class="course-row" id="' + c.slug + '">' + head + groups.map(g =>
        '<details class="lecture"' + (g.id ? ' id="' + c.slug + '-' + g.id + '"' : '') + '><summary><span>' + esc(g.title) +
        '</span><span class="meta">' + nSims(g.sims.length) + '</span></summary>' + simItems(c, g) + '</details>').join('') + '</section>';
    }).join('');
    // a link like index.html#em-lecture-03 opens that lecture
    const open = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
    open(); window.addEventListener('hashchange', open);
  };
})();
