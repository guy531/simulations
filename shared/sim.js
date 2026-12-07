/* Shared helpers for every page: theme switch, KaTeX, canvas drawing.
   Loaded in <head> without defer, so the saved theme is applied before the page paints. */
(function () {
  const KEY = 'sims-theme';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  const saved = store.get(KEY);
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;

  const themeListeners = [];

  function initPage() {
    // Theme button: any element with data-theme-toggle.
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const label = () => { btn.setAttribute('aria-checked', document.documentElement.dataset.theme === 'dark' ? 'true' : 'false'); };
      label();
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        store.set(KEY, next);
        label();
        themeListeners.forEach(f => f());
      });
    });
    renderMath();
  }

  // KaTeX: the page includes katex + auto-render from CDN with defer; render once they are there.
  function renderMath() {
    if (!window.renderMathInElement) { setTimeout(renderMath, 60); return; }
    document.querySelectorAll('[data-math]').forEach(el => window.renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false,
    }));
  }

  // Text set from JS (badges, captions that change) with formulas in $…$: set it and render the formulas.
  function math(el, html) {
    if (el.dataset.src === html) return;          // called on every redraw: only when the text changes
    el.dataset.src = html; el.innerHTML = html;
    const go = () => window.renderMathInElement ? window.renderMathInElement(el, {
      delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false,
    }) : setTimeout(go, 60);
    go();
  }

  /* ---------------- canvas helpers ---------------- */

  function colors() {
    const cs = getComputedStyle(document.documentElement);
    const o = {};
    ['bg', 'card', 'plot', 'line', 'grid', 'ink', 'title', 'muted', 'accent', 'curve', 'curve2', 'curve3', 'mono', 'head', 'font', 'math']
      .forEach(k => { o[k] = cs.getPropertyValue('--' + k).trim(); });
    return o;
  }

  // Size the backing store to the CSS size times devicePixelRatio. Returns null if too small to draw.
  function fit(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (w < 60 || h < 60) return null;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr'; // the page may be RTL; numbers and formulas on canvases are not
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function niceStep(span, n) {
    const raw = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }
  function ticks(min, max, n) {
    const s = niceStep(max - min, n), out = [];
    for (let v = Math.ceil(min / s - 1e-9) * s; v <= max + s * 1e-9; v += s) out.push(Math.abs(v) < s * 1e-9 ? 0 : v);
    return out;
  }
  function fmt(v, digits) {
    if (!isFinite(v)) return '—';
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 1e4 || a < 1e-3) { // 4.705×10⁻⁴: mantissa with (digits) significant figures, exponent as superscript
      const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
      const [m, e] = v.toExponential(Math.max(0, (digits == null ? 3 : digits) - 1)).split('e');
      return m + '×10' + String(+e).split('').map(ch => SUP[ch]).join('');
    }
    if (a >= 1000) return String(Math.round(v)); // toPrecision would write 1.00e+3
    return v.toPrecision(digits == null ? 3 : digits).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  }

  // Text with sub/superscripts: "B_{z}", "a^{2}", "μ_{0}I/a". Italic for Latin letters is up to the caller's font.
  function rich(ctx, str, x, y, opt) {
    opt = opt || {};
    const size = opt.size || 14, font = opt.font || ('italic ' + size + 'px ' + (colors().math || 'serif'));
    const parts = [];
    // \mathrm{…} is upright as a whole, like KaTeX (units: T (\mathrm{K}))
    str.replace(/\\mathrm\{([^}]*)\}|([_^])\{([^}]*)\}|([^_^\\]+|\\)/g, (m, rm, kind, inner, plain) => {
      parts.push(rm != null ? { t: rm, k: '', rm: true } : plain != null ? { t: plain, k: '' } : { t: inner, k: kind });
    });
    const small = font.replace(/(\d+)px/, (m, n) => Math.round(n * 0.72) + 'px');
    // Like KaTeX: only single letters are italic. A word as a sub/superscript (B_{out}, E_{dip}) is a label, function
    // names (ln, cos, …), digits and operators are upright. KaTeX_Math only has italic letters, so upright is KaTeX_Main.
    const up = f => f.replace(/\bitalic\s+/, '').replace('KaTeX_Math', 'KaTeX_Main');
    const fonts = { '': [font, up(font)], s: [small, up(small)] };
    const FN = /^(ln|log|exp|sinh|cosh|tanh|sin|cos|tan|max|min|cov|Var)$/;
    const segs = [];
    parts.forEach(p => {
      const [it, upr] = fonts[p.k ? 's' : ''], word = p.k && /^[A-Za-z]{2,}$/.test(p.t);
      if (word || p.rm) { segs.push({ t: p.t, k: p.k, f: upr }); return; }
      p.t.replace(/[A-Za-z]+|[Ͱ-Ͽ]|[^A-Za-zͰ-Ͽ]+/g, m => {
        if (/^[A-Za-z]+$/.test(m) && !FN.test(m)) { for (const ch of m) segs.push({ t: ch, k: p.k, f: it }); }
        else segs.push({ t: m, k: p.k, f: /^[α-ωϑϕϵϖ]$/.test(m) ? it : upr });   // like KaTeX: small Greek italic, capital (Δ, Ψ) upright
      });
    });
    const fontOf = p => p.f;
    let width = 0;
    segs.forEach(p => { ctx.font = fontOf(p); p.w = ctx.measureText(p.t).width; width += p.w; });
    let cx = opt.align === 'center' ? x - width / 2 : opt.align === 'right' ? x - width : x;
    // parts are placed one after another from cx, so draw each from its left end (whatever align the caller left set)
    const base = ctx.textBaseline, al = ctx.textAlign; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const dy = opt.baseline === 'middle' ? size * 0.35 : opt.baseline === 'top' ? size * 0.8 : 0;
    segs.forEach(p => {
      ctx.font = fontOf(p);
      ctx.fillText(p.t, cx, y + dy + (p.k === '_' ? size * 0.28 : p.k === '^' ? -size * 0.38 : 0));
      cx += p.w;
    });
    ctx.textBaseline = base; ctx.textAlign = al;
    return width;
  }

  function arrow(ctx, x1, y1, x2, y2, head) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return;
    head = Math.min(head || 9, L * 0.6);
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * head * 0.6, y2 - uy * head * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * head - uy * head * 0.45, y2 - uy * head + ux * head * 0.45);
    ctx.lineTo(x2 - ux * head + uy * head * 0.45, y2 - uy * head - ux * head * 0.45);
    ctx.closePath(); ctx.fill();
  }

  /* Axes with grid. o = {xmin,xmax,ymin,ymax,xlog,ylog,xlabel,ylabel}. Returns {X, Y, box}.
     Sizes: tick numbers TICK px, axis titles TITLE px. The y title is centred on the plot's height and in the
     strip between the canvas edge and the tick numbers. */
  const TICK = 16, TITLE = 19;
  function axes(ctx, w, h, o) {
    const c = colors();
    const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const pow = v => { const e = Math.round(Math.log10(v)); return e >= -2 && e <= 3 ? fmt(v) : '10' + String(e).split('').map(ch => SUP[ch]).join(''); };
    const label = (v, log) => log ? pow(v) : fmt(v);
    const tx = v => o.xlog ? Math.log10(v) : v, ty = v => o.ylog ? Math.log10(v) : v;
    const x0 = tx(o.xmin), x1 = tx(o.xmax), y0 = ty(o.ymin), y1 = ty(o.ymax);
    // one tick per decade, or every 2, 3, 5, … decades when a wide range would crowd them (room: px per tick)
    const logTicks = (a, b, room) => {
      const nd = Math.floor(b + 1e-9) - Math.ceil(a - 1e-9), fit = Math.max(1, Math.floor(room || 1e9));
      const st = nd <= fit ? 1 : [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50].find(s => nd / s <= fit) || 100;
      const out = []; for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e++) if (e % st === 0) out.push(Math.pow(10, e)); return out;
    };
    // y ticks first: the left margin depends on how wide their numbers are
    const top = 12, bottom = h - (TICK + 8 + TITLE + 10);
    const yt = o.ylog ? logTicks(y0, y1, (bottom - top) / 30) :ticks(o.ymin, o.ymax, Math.max(3, Math.floor((bottom - top) / 50)));
    ctx.save();
    ctx.font = TICK + 'px ' + c.mono;
    const yw = Math.max(...yt.map(v => ctx.measureText(label(v, o.ylog)).width));
    const titleStrip = o.ylabel ? TITLE + 12 : 6;
    // right margin: room for half of the last x number, which may sit on the edge (2000 was cut)
    const xw = ctx.measureText(label(o.xmax, o.xlog)).width;
    const box = { l: Math.ceil(titleStrip + yw + 8), r: w - Math.max(16, Math.ceil(xw / 2) + 3), t: top, b: bottom };
    const X = v => box.l + (tx(v) - x0) / (x1 - x0) * (box.r - box.l);
    const Y = v => box.b - (ty(v) - y0) / (y1 - y0) * (box.b - box.t);
    const xt = o.xlog ? logTicks(x0, x1, (box.r - box.l) / 58) :ticks(o.xmin, o.xmax, Math.max(3, Math.floor((box.r - box.l) / 80)));

    ctx.lineWidth = 1; ctx.strokeStyle = c.grid;
    xt.forEach(v => { const x = Math.round(X(v)) + .5; ctx.beginPath(); ctx.moveTo(x, box.t); ctx.lineTo(x, box.b); ctx.stroke(); });
    yt.forEach(v => { const y = Math.round(Y(v)) + .5; ctx.beginPath(); ctx.moveTo(box.l, y); ctx.lineTo(box.r, y); ctx.stroke(); });
    ctx.strokeStyle = c.muted; ctx.strokeRect(box.l + .5, box.t + .5, box.r - box.l, box.b - box.t);
    ctx.fillStyle = c.muted;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    xt.forEach(v => ctx.fillText(label(v, o.xlog), X(v), box.b + 6));
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    yt.forEach(v => ctx.fillText(label(v, o.ylog), box.l - 7, Y(v)));
    ctx.fillStyle = c.ink;
    if (o.xlabel) rich(ctx, o.xlabel, (box.l + box.r) / 2, h - 8, { align: 'center', size: TITLE });
    if (o.ylabel) {
      ctx.translate(titleStrip / 2 + 1, (box.t + box.b) / 2); ctx.rotate(-Math.PI / 2);
      rich(ctx, o.ylabel, 0, 0, { align: 'center', size: TITLE, baseline: 'middle' });
    }
    ctx.restore();
    return { X, Y, box };
  }

  // Polyline through points [x,y] in pixels, breaking at non-finite values.
  function poly(ctx, pts) {
    ctx.beginPath(); let pen = false;
    for (const p of pts) {
      if (!isFinite(p[0]) || !isFinite(p[1])) { pen = false; continue; }
      if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; }
    }
    ctx.stroke();
  }

  // A legend inside the plot: a soft panel in a corner of box, one row per item.
  // item: { color, kind: 'line' | 'dot' | 'ring' | 'area', math: 'A_{y}' (drawn by rich) or text: 'Hebrew words' }.
  // opt.corner: 'tl' (default), 'tr', 'bl', 'br'; or opt.avoid: points [x, y] in pixels (the curves), and the corner
  // that hides the fewest of them is used. Smaller on narrow plots. Returns the panel's rectangle.
  function legend(ctx, box, items, opt) {
    opt = opt || {};
    const small = box.r - box.l < 420;
    const c = colors(), size = small ? 13 : 16, rowH = small ? 19 : 24, pad = small ? 6 : 9, sw = small ? 20 : 28, gap = small ? 6 : 9;
    const textFont = size - 1 + 'px ' + c.font;
    const labelW = it => {
      if (it.math) { ctx.save(); ctx.fillStyle = 'transparent'; const w = rich(ctx, it.math, -1e4, -1e4, { size }); ctx.restore(); return w; }
      ctx.font = textFont; return ctx.measureText(it.text).width;
    };
    const W = pad * 2 + sw + gap + Math.max(...items.map(labelW)), H = pad * 2 + rowH * items.length - 4;
    const m = small ? 6 : 10;
    const at = k => [k[1] === 'l' ? box.l + m : box.r - m - W, k[0] === 't' ? box.t + m : box.b - m - H];
    let corner = opt.corner || 'tl';
    if (opt.avoid) {
      let best = Infinity;
      ['tl', 'tr', 'bl', 'br'].forEach(k => {
        const [x, y] = at(k);
        const n = opt.avoid.filter(p => p[0] > x - 4 && p[0] < x + W + 4 && p[1] > y - 4 && p[1] < y + H + 4).length;
        if (n < best) { best = n; corner = k; }
      });
    }
    const [x0, y0] = at(corner);
    ctx.save();
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, W, H, 5) : ctx.rect(x0, y0, W, H);
    ctx.globalAlpha = 0.93; ctx.fillStyle = c.plot; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
    items.forEach((it, i) => {
      const yc = y0 + pad + rowH * i + rowH / 2 - 2, xs = x0 + pad;
      ctx.strokeStyle = ctx.fillStyle = it.color;
      if (it.kind === 'dot') { ctx.beginPath(); ctx.arc(xs + sw / 2, yc, 4, 0, 2 * Math.PI); ctx.fill(); }
      else if (it.kind === 'ring') { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(xs + sw / 2, yc, 4.5, 0, 2 * Math.PI); ctx.stroke(); }
      else if (it.kind === 'area') { ctx.globalAlpha = 0.16; ctx.fillRect(xs, yc - 8, sw, 16); ctx.globalAlpha = 1; }
      else { ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xs + 1, yc); ctx.lineTo(xs + sw - 1, yc); ctx.stroke(); }
      ctx.fillStyle = c.ink; const xt = xs + sw + gap;
      if (it.math) rich(ctx, it.math, xt, yc, { size, baseline: 'middle' });
      else {
        // words in the page's language: Hebrew right to left, English (an English course) left to right
        const rtl = document.documentElement.dir !== 'ltr';
        ctx.font = textFont; ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(it.text, rtl ? xt + labelW(it) : xt, yc + 1); ctx.direction = 'ltr';
      }
    });
    ctx.restore();
    return { x: x0, y: y0, w: W, h: H };
  }

  // Arrow keys move the point of a picture after it was dragged (or after Tab reaches the picture):
  // each key steps a slider and fires its 'input' event, so the page's own slider code does the rest.
  // map: { x: [slider, sign], y: [slider, sign] } for ←/→ and ↑/↓ (sign −1 when "up" lowers the slider; or a function giving it). Shift: 10 steps.
  function arrowKeys(canvas, map) {
    canvas.tabIndex = 0;
    canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
    canvas.addEventListener('keydown', e => {
      const k = { ArrowRight: ['x', 1], ArrowLeft: ['x', -1], ArrowUp: ['y', 1], ArrowDown: ['y', -1] }[e.key];
      // map may be a function (dx, dy, n): the page moves its point itself, e.g. right/left/up/down on the screen
      if (k && typeof map === 'function') { e.preventDefault(); map(k[0] === 'x' ? k[1] : 0, k[0] === 'y' ? k[1] : 0, e.shiftKey ? 10 : 1); return; }
      if (!k || !map[k[0]]) return;
      e.preventDefault();
      const [el, sg] = map[k[0]], sign = typeof sg === 'function' ? sg() : sg, n = e.shiftKey ? 10 : 1;
      if (k[1] * sign > 0) el.stepUp(n); else el.stepDown(n);
      el.dispatchEvent(new Event('input'));
    });
  }

  // Calls fn on load, on resize of any watched element, and on theme change; at most once per frame.
  function redrawOn(fn, els) {
    let queued = false;
    const run = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; try { fn(); } catch (e) { console.error(e); } }); };
    if (window.ResizeObserver) { const ro = new ResizeObserver(run); els.forEach(e => ro.observe(e)); }
    window.addEventListener('resize', run);
    themeListeners.push(run);
    // fonts (KaTeX, Heebo) may arrive after the first drawing: draw again when they do
    if (document.fonts) { document.fonts.ready.then(run); document.fonts.addEventListener('loadingdone', run); }
    run();
    return run;
  }

  // The header's reset button (pages.js) puts every control back to its starting value and fires its events;
  // a page registers here what the controls do not hold (a 3D view's angles, a running animation, a dragged start).
  const resetHooks = [];
  function onReset(fn) { resetHooks.push(fn); }
  function runResetHooks() { resetHooks.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); }

  window.Sim = { colors, fit, ticks, fmt, rich, arrow, axes, poly, legend, arrowKeys, redrawOn, math, store, onReset, runResetHooks };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPage); else initPage();
})();
