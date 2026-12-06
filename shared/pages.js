/* Builds the home page and the course pages from window.CATALOG. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const count = c => c.groups.reduce((n, g) => n + g.sims.length, 0);

  window.renderHome = function (el) {
    el.innerHTML = '<div class="courses">' + window.CATALOG.courses.map(c => {
      const n = count(c);
      const meta = (c.number ? 'קורס ' + c.number + ' · ' : '') + (n ? n + (n === 1 ? ' סימולציה' : ' סימולציות') : 'בקרוב');
      const inner = '<h2 dir="' + c.dir + '">' + esc(c.title) + '</h2><div class="meta">' + meta + '</div>';
      return n ? '<a class="course" href="' + c.slug + '/index.html">' + inner + '</a>'
               : '<div class="course soon">' + inner + '</div>';
    }).join('') + '</div>';
  };

  window.renderCourse = function (slug, el) {
    const c = window.CATALOG.courses.find(x => x.slug === slug);
    if (!c) { el.textContent = 'קורס לא נמצא.'; return; }
    document.querySelectorAll('[data-course-title]').forEach(h => { h.textContent = c.title; h.dir = c.dir; });
    document.title = c.title + ' · סימולציות';
    if (!count(c)) { el.innerHTML = '<p class="intro">עדיין אין כאן סימולציות.</p>'; return; }
    el.innerHTML = c.groups.filter(g => g.sims.length).map(g =>
      '<section class="group"><h2>' + esc(g.title) + '</h2><ul class="simlist">' +
      g.sims.map(s => '<li><a href="' + esc(s.file) + '"><div class="t">' + esc(s.title) + '</div><div class="d">' + esc(s.desc) + '</div></a></li>').join('') +
      '</ul></section>').join('');
  };
})();
