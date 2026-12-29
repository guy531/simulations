/* Shared slide engine for the lecture decks (Guy, course 20125).
   Markup: <section class="slide" data-steps="N" data-init="fn" data-onstep="fn"> ... </section>
   Elements with data-step="k" appear at step k; data-until="k" removes one from step k on, data-from="k" keeps it out of the layout before step k.  <body data-footer="..."> sets the footer text.
   Keys: Right/Down/PageDown/Space/Enter = next, Left/Up/PageUp/Backspace = back,
         P = presenter corner, F = full screen, Home = first slide.
   Anything inside .interactive (or an <input>/<button>) never advances the slide. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const BASE = document.currentScript.src.replace(/[^/]*$/, "");   // folder of the shared files

  /* ---------- helpers for figures (physics coordinates: y up) ---------- */
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // MathML label centred at (x, y) of an SVG whose user units are "figure units";
  // size = font size in those units.
  function mathLabel(parent, x, y, mathml, size, color) {
    const k = size / 40;
    const g = el("g", { transform: `translate(${x} ${-y}) scale(${k})` }, parent);
    const fo = el("foreignObject", { x: -300, y: -70, width: 600, height: 140 }, g);
    const div = document.createElementNS("http://www.w3.org/1999/xhtml", "div");
    div.className = "svgmath";
    if (color) div.style.color = color;
    div.innerHTML = "<math>" + mathml + "</math>";
    fo.appendChild(div);
    g.setMath = m => { div.innerHTML = "<math>" + m + "</math>"; };
    return g;
  }
  // straight arrow from (x1,y1) to (x2,y2), physics coords
  function arrow(parent, x1, y1, x2, y2, opt) {
    opt = opt || {};
    const w = opt.width || 0.06, head = opt.head || 0.32, color = opt.color || "var(--line)";
    const g = el("g", {}, parent);
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1e-6) return g;
    const ux = dx / L, uy = dy / L;
    const hx = x2 - ux * head * 0.85, hy = y2 - uy * head * 0.85;
    el("line", { x1: x1, y1: -y1, x2: hx, y2: -hy, stroke: color, "stroke-width": w,
      "stroke-linecap": "round", "stroke-dasharray": opt.dash || "none" }, g);
    const px = -uy, py = ux, hw = head * 0.42;
    el("path", { d: `M${x2} ${-y2} L${x2 - ux * head + px * hw} ${-(y2 - uy * head + py * hw)} ` +
      `L${x2 - ux * head - px * hw} ${-(y2 - uy * head - py * hw)} Z`, fill: color }, g);
    return g;
  }
  // field symbols: into the page (x in a circle) and out of the page (dot in a circle)
  function intoPage(parent, x, y, r, color) {
    const g = el("g", { transform: `translate(${x} ${-y})` }, parent);
    color = color || "#9aa0a8";
    el("circle", { cx: 0, cy: 0, r: r, fill: "none", stroke: color, "stroke-width": r * 0.16 }, g);
    const d = r * 0.7;
    el("path", { d: `M${-d} ${-d} L${d} ${d} M${-d} ${d} L${d} ${-d}`, stroke: color, "stroke-width": r * 0.16 }, g);
    return g;
  }
  function outOfPage(parent, x, y, r, color) {
    const g = el("g", { transform: `translate(${x} ${-y})` }, parent);
    color = color || "#9aa0a8";
    el("circle", { cx: 0, cy: 0, r: r, fill: "none", stroke: color, "stroke-width": r * 0.16 }, g);
    el("circle", { cx: 0, cy: 0, r: r * 0.25, fill: color }, g);
    return g;
  }
  // light from the upper left and a darker rim, laid over the colour of the charge (once for the whole page)
  function ballShade() { if (document.getElementById("ballLight")) return;
    const s = el("svg", { width: 0, height: 0, style: "position:absolute" }, document.body), d = el("defs", {}, s);
    const grad = (id, a, stops) => { const g = el("radialGradient", Object.assign({ id }, a), d); stops.forEach(([o, c, k]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": k }, g)); };
    grad("ballLight", { cx: 0.34, cy: 0.28, r: 0.5 }, [[0, "#fff", 0.42], [1, "#fff", 0]]);
    grad("ballDark", { cx: 0.42, cy: 0.38, r: 0.66 }, [[0.55, "#000", 0], [1, "#000", 0.32]]); }
  function charge(parent, x, y, r, sign) {
    const g = el("g", { transform: `translate(${x} ${-y})` }, parent);
    el("circle", { cx: 0, cy: 0, r: r, fill: sign > 0 ? "var(--pos)" : "var(--neg)" }, g);
    ballShade(); el("circle", { cx: 0, cy: 0, r: r, fill: "url(#ballLight)" }, g); el("circle", { cx: 0, cy: 0, r: r, fill: "url(#ballDark)" }, g);   // a ball, as in the 3D figures
    const s = r * 0.55, w = r * 0.22;
    el("path", { d: sign > 0 ? `M${-s} 0 H${s} M0 ${-s} V${s}` : `M${-s} 0 H${s}`,
      stroke: "#fff", "stroke-width": w, "stroke-linecap": "round" }, g);
    return g;
  }
  // svg client point -> physics coords
  function svgPoint(svg, e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, -p.y];
  }
  // tiny MathML builders
  const M = {
    vec: s => `<mover accent="true"><mi>${s}</mi><mo stretchy="false">&#x2192;</mo></mover>`,
    num: v => `<mn>${v}</mn>`,
  };
  window.Deck = { NS, el, mathLabel, arrow, intoPage, outOfPage, charge, svgPoint, M };

  /* ---------- engine ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const stage = document.getElementById("stage");
    const footer = document.createElement("div"); footer.id = "footer";
    footer.textContent = document.body.dataset.footer || "";
    const counter = document.createElement("div"); counter.id = "counter";
    const pres = document.createElement("div"); pres.id = "presenter"; pres.textContent = "אזור המרצה (נשאר ריק)";
    stage.append(footer, counter, pres);
    document.querySelectorAll("msqrt").forEach(q => {    // a root sign of the right height, see mrow.sqrt in deck.css
      const r = document.createElementNS("http://www.w3.org/1998/Math/MathML", "mrow"); r.setAttribute("class", "sqrt"); r.append(...q.childNodes); q.replaceWith(r);
    });
    document.querySelectorAll(".final").forEach(q => {   // the box of a final answer draws itself, then a check mark (CSS: .final.draw in deck.css)
      q.classList.add("draw"); if (q.tagName === "B") q.classList.add("inl");   // inl: an answer inside a line
      q.insertAdjacentHTML("beforeend", '<svg class="check" viewBox="0 0 30 30"><path d="M4 17 L12 25 L27 6" pathLength="1"/></svg><svg class="frame"><rect pathLength="1" rx="8"/></svg>');
    });
    document.querySelectorAll(".formula").forEach(q =>   // the frame of a formula to remember: the line draws itself, then the colour fills in (CSS: .formula .frame in deck.css)
      q.insertAdjacentHTML("beforeend", '<svg class="frame"><rect pathLength="1" rx="10.5"/></svg>'));
    const tp = document.querySelector(".titlepage");
    if (tp && document.body.dataset.author && !tp.querySelector(".author")) {
      const a = document.createElement("div"); a.className = "author"; a.textContent = document.body.dataset.author; tp.append(a);
    }
    if (tp && !tp.querySelector(".logo")) {             // Open University logo (vector), top left of the title slide
      const l = document.createElement("img"); l.className = "logo"; l.src = BASE + "logo_op.svg"; l.alt = ""; tp.append(l);
    }

    const slides = [...document.querySelectorAll(".slide")];
    let cur = 0, step = 0;
    /* the final answer flies from its equation into the box:  <span class="final" data-src="#equation" data-wait="900">
       the symbols with the same data-k in both formulas fly, the rest of the answer fades in, then the box is drawn.
       <mrow class="res" data-step="..."> at the end of the equation = the result, which appears first (after data-wait ms) */
    let flyRun = 0, flyPrev = null;
    function flyAnswers(s) {
      const run = ++flyRun, p = flyPrev, alive = () => run === flyRun; flyPrev = [s, step];
      s.querySelectorAll(".final[data-src]").forEach(q => {
        const li = q.closest("[data-step]"), to = q.querySelector("math"), from = s.querySelector(q.dataset.src), res = from.querySelector(".res"), words = q.querySelectorAll(":scope > span");
        const go = p && p[0] === s && p[1] === step - 1 && +li.dataset.step === step, wait = +(q.dataset.wait || 0), t = wait + (res ? 1000 : 200);
        q.classList.toggle("wait", go);                       // no box before the answer has arrived
        const vis = (e, o, tr) => { e.style.transition = tr || "none"; e.style.opacity = o; };
        vis(to, go ? 0 : 1); words.forEach(w => vis(w, go ? 0 : 1));
        if (res) res.style.transition = go ? `opacity .5s ${wait}ms` : "";
        if (!go) return;
        const keys = [...to.querySelectorAll("[data-k]")].map(e => e.dataset.k).filter(k => from.querySelector(`[data-k="${k}"]`));
        setTimeout(() => { if (alive()) morphEq(s, from, to, { keys, keep: true, alive, done: () => q.classList.remove("wait") }); }, t);
        setTimeout(() => { if (alive()) words.forEach(w => vis(w, 1, "opacity .4s")); }, t + 1400);
      });
    }
    /* substitution inside one formula:  <span class="final subst wait" data-num="2" data-merge="3"><math> v SEG RES </math></span>
         a symbol that turns into a number: <mpadded class="slot"><mpadded class="num" width="0"><mrow>number</mrow></mpadded><mrow class="sym">symbol</mrow></mpadded>
         SEG = <mpadded class="seg"><mrow><mspace class="base"/> = root.. </mrow></mpadded>, vanishes in the merge;   RES = <mpadded class="res2" width="0"><mrow> = result </mrow></mpadded>
       step data-num: the symbols turn into numbers one after the other;  step data-res (default: data-merge): the result appears;
       step data-merge: SEG vanishes and the rest closes up, box, check mark (words after the formula, e.g. a direction, fade in).  Equal steps run one after the other.
       Without data-merge (class "subst" only): an intermediate result, no box.  <section data-map="0,1,1,2">: the step that data-onstep gets for every step of the slide.
       The state is a function of the time t (ms) since the step began; t = Infinity: the final state, without animation */
    /* the store: the data of the question stay under the figure, and every substitution takes its numbers from there (Guy, 2026-12-29)
         <div class="store"> <div class="it" data-g="m"><math> m = <mrow class="val">3.2..</mrow> kg </math></div> ... </div>
       data-in="2" data-src="#given": the item comes at step 2, flying from that element;  data-out="9": it leaves at step 9;  data-dim="0": grey from step 0 on (it does not hold in this part);
       style="--x:26px;--r:1": place in the card (from its left edge) and row 1 or 2.
       In a formula: <mpadded class="slot" data-g="m">, and class "to" on the number itself inside .num (without the dot or the square).
       A number that is not in the store but stands in a line above: data-give="R" on it */
    const giver = (s, g) => s.querySelector(`.store .it:not(.off)[data-g="${g}"] .val`) || s.querySelector(`[data-give="${g}"]`);
    function flight(s, from, to, color, look = to) {   // look: the element that is copied
                      // a copy of `to` that goes from the place of `from` to its own place;  paint(f, on), f = 0..1
      // places are taken from the first digit or letter (lead), not from the whole expression: in Firefox the box of a number with a power of ten is higher inside <math> than in a fraction, and it jumped by 5 px on landing
      const S = stage.getBoundingClientRect(), k = 1920 / S.width, lead = e => e.matches("mn, mi") ? e : e.querySelector("mn, mi"), mid = e => { const r = lead(e).getBoundingClientRect(); return [(r.left + r.width / 2 - S.left) * k, (r.top + r.height / 2 - S.top) * k]; };
      const f = document.createElement("div"), size = e => parseFloat(getComputedStyle(e).fontSize), z0 = size(from) / size(to), [x0, y0] = mid(from), [x1, y1] = mid(to);
      f.className = "flyer"; f.style.cssText = `position:absolute; left:0; top:0; direction:ltr; white-space:nowrap; line-height:1; z-index:7; pointer-events:none; opacity:0; color:${color || "inherit"}`;
      f.innerHTML = look.localName === "math" ? look.outerHTML : "<math>" + look.outerHTML + "</math>"; const m = f.firstElementChild;
      f.querySelectorAll("[style], [data-give]").forEach(e => { e.removeAttribute("style"); e.removeAttribute("data-give"); }); m.style.fontSize = size(to) + "px"; s.append(f);
      const [cx, cy] = mid(m); f.style.left = -cx + "px"; f.style.top = -cy + "px"; f.style.transformOrigin = `${cx}px ${cy}px`; f.style.willChange = "transform";
      f.lift = 40; f.wait = 0; const box = m.getBoundingClientRect(), off = (box.left + box.width / 2 - S.left) * k - cx;      // off: from the first digit to the middle
      f.path = { x0: x0 + off, y0, x1: x1 + off, y1, w: box.width * k, h: size(to) * 1.25 };
      f.paint = (p, on) => { f.style.opacity = on ? 1 : 0; f.style.transform = `translate(${x0 + (x1 - x0) * p}px, ${y0 + (y1 - y0) * p - f.lift * Math.sin(Math.PI * p)}px) scale(${z0 + (1 - z0) * p})`; };
      return f;
    }
    /* numbers that fly together must not run over each other: every one gets the height of its arc (lift) and a short delay (wait), the combination with the least overlap */
    function lanes(fs) {
      const opt = []; for (const lift of [40, 0, 80, -40, 120, -80, 160, -120]) for (const wait of [0, 250, 500]) opt.push([lift, wait]);
      const T = 2400, at = (f, o, t) => { const x = Math.min(1, Math.max(0, (t - o[1]) / 1900)), p = x * x * (3 - 2 * x), q = f.path; return [q.x0 + (q.x1 - q.x0) * p, q.y0 + (q.y1 - q.y0) * p - o[0] * Math.sin(Math.PI * p)]; };
      const n = Math.min(fs.length, 4), pts = fs.map(f => opt.map(o => Array.from({ length: 25 }, (_, i) => at(f, o, T * i / 24)))), own = opt.map(o => Math.abs(o[0] - 40) / 200 + o[1] / 600), hit = {};
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const w = (fs[a].path.w + fs[b].path.w) / 2 + 8, h = (fs[a].path.h + fs[b].path.h) / 2;
        hit[a + "," + b] = opt.map((_, i) => opt.map((_, j) => pts[a][i].reduce((s, p, t) => { const r = pts[b][j][t]; return s + Math.max(0, 1 - Math.abs(p[0] - r[0]) / w) * Math.max(0, 1 - Math.abs(p[1] - r[1]) / h) * 20; }, 0))); }
      let best = 1e9, pick = []; const cur = [];
      (function go(a, c) { if (c >= best) return; if (a === n) { best = c; pick = [...cur]; return; }
        opt.forEach((_, i) => { let d = c + own[i]; for (let b = 0; b < a; b++) d += hit[b + "," + a][cur[b]][i]; cur[a] = i; go(a + 1, d); }); })(0, 0);
      pick.forEach((i, a) => { [fs[a].lift, fs[a].wait] = opt[i]; }); return best;
    }
    let stRun = 0, stPrev = null;
    function stores(s) {
      const run = ++stRun, p = stPrev; stPrev = [s, step]; const go = p && p[0] === s && p[1] === step - 1;
      const its = [...s.querySelectorAll(".store .it")]; if (!its.length) return;
      s.querySelectorAll(".store .val, [data-give]").forEach(e => { e.style.color = ""; });
      const here = i => step >= +(i.dataset.in || 0) && step < +(i.dataset.out || 1e9), coming = [], leaving = [];
      its.forEach(i => { i.classList.toggle("off", !here(i)); i.style.opacity = here(i) ? 1 : 0;
        if (go && here(i) && +i.dataset.in === step && i.dataset.src) coming.push(i);
        if (go && +i.dataset.out === step) leaving.push(i); });
      its.forEach(i => i.classList.toggle("dim", i.dataset.dim !== undefined && step >= +i.dataset.dim));
      if (!coming.length) return;
      const ramp = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
      const fs = coming.map(i => flight(s, s.querySelector(i.dataset.src), i.querySelector(":scope > math"))), FLY = 1500, END = 400 + FLY, t0 = performance.now();
      const paint = t => { coming.forEach((i, n) => { const a = 300; fs[n].paint(ramp(t, a, a + FLY), t >= a && t < a + FLY); i.style.opacity = t >= a + FLY ? 1 : 0; });
        leaving.forEach(i => { i.style.opacity = 1 - ramp(t, 1000, 1500); }); };
      paint(0);
      requestAnimationFrame(function tick() { if (run !== stRun) return; const t = performance.now() - t0; paint(t); if (t < END) requestAnimationFrame(tick); else fs.forEach(f => f.remove()); });
    }
    /* a formula is copied from above into the line where numbers are put in it:  <span class="subst" data-copy="#aDst">; it flies when its line appears.
       In parts, each to its place in the new line:  data-copy="#cT>.cpA;#cF>.cpB" */
    let cpRun = 0, cpPrev = null;
    function copies(s) {
      const run = ++cpRun, p = cpPrev; cpPrev = [s, step]; const go = p && p[0] === s && p[1] === step - 1;
      s.querySelectorAll("[data-copy]").forEach(q => {
        const to = q.querySelector("math"); to.style.opacity = "";
        if (!go || +q.closest("[data-step]").dataset.step !== step) return;
        const fs = q.dataset.copy.split(";").map(c => { const [a, b] = c.split(">"), from = s.querySelector(a); return flight(s, from, b ? q.querySelector(b) : to, "", from); }), t0 = performance.now(), A = 250, FLY = 1300; to.style.opacity = 0;
        requestAnimationFrame(function tick() { if (run !== cpRun) return; const t = performance.now() - t0, x = Math.min(1, Math.max(0, (t - A) / FLY)); fs.forEach(f => f.paint(x * x * (3 - 2 * x), true));
          if (x < 1) requestAnimationFrame(tick); else { to.style.opacity = ""; fs.forEach(f => f.remove()); } });
      });
    }
    let subRun = 0, subPrev = null;
    function substitute(s) {
      const run = ++subRun, p = subPrev; subPrev = [s, step];
      const k = 1920 / stage.getBoundingClientRect().width, wid = e => e.getBoundingClientRect().width * k, TEAL = "#1f6f8b";
      const ramp = (t, a, b) => { if (t === Infinity) return 1; const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
      s.querySelectorAll(".subst").forEach(q => {
        const none = 1e9, nNum = +q.dataset.num, nMerge = +(q.dataset.merge || none), nRes = +(q.dataset.res || nMerge);
        const seg = q.querySelector(".seg"), res = q.querySelector(".res2"), check = q.querySelector(".check"), words = [...q.querySelectorAll(":scope > span")];
        const go = p && p[0] === s && p[1] === step - 1 && [nNum, nRes, nMerge].includes(step);
        const slots = [...q.querySelectorAll(".slot")].map(e => { const sym = e.querySelector(".sym"), num = e.querySelector(".num"); return { e, sym, num, w0: wid(sym), w1: wid(num.firstElementChild), give: e.dataset.g && giver(s, e.dataset.g) }; });
        const fly = slots.some(o => o.give), T0 = fly ? 100 : 900, DT = fly ? 0 : 800;      // with a store: all the numbers light up, and fly together from it to the places of the symbols (Guy, 2026-12-29)
        const numbers = t => slots.forEach((o, i) => {
          const a = T0 + DT * i, late = fly ? 1900 : 0, open = fly ? 1300 : 0; o.e.setAttribute("width", o.w0 + (o.w1 - o.w0) * ramp(t, a + 400 + open, a + 900 + open * 1.3) + "px");
          o.sym.style.color = t > a ? TEAL : ""; o.sym.style.opacity = 1 - ramp(t, a + 350 + open, a + 650 + open);
          o.num.style.color = t < a + 1700 + late * 1.2 ? TEAL : ""; o.num.style.opacity = fly ? ramp(t, a + 2700 + (o.f ? o.f.wait : 0), a + 2750 + (o.f ? o.f.wait : 0)) : ramp(t, a + 700, a + 1050);
          if (o.give) { o.give.style.color = t > a && t < a + 3300 ? TEAL : ""; const w = o.f ? o.f.wait : 0; if (o.f) o.f.paint(ramp(t, a + 800 + w, a + 2700 + w), t > a + 750 + w && t < a + 2800 + w); } });
        const TN = fly ? 3900 : 900 + 800 * slots.length + 700, tRes = nRes === nNum ? TN : 0, tMerge = nMerge === nRes ? tRes : -1700, END = tMerge + 2900;
        if (seg) { ["width", "height", "depth"].forEach(x => seg.removeAttribute(x)); seg.style.opacity = 1; }
        numbers(step > nNum || step === nNum && !go ? Infinity : 0);
        let W = 0, R = res ? wid(res.firstElementChild) : 0, up = 0, down = 0;
        words.forEach(w => { w.style.display = "inline-block"; w.style.width = "auto"; }); const wide = words.map(wid);
        if (seg) { if (step === nNum && go) numbers(Infinity);          // the sizes of the numbers version
          const r = seg.firstElementChild.getBoundingClientRect(), base = seg.querySelector(".base").getBoundingClientRect().bottom;
          W = r.width * k; up = (base - r.top) * k; down = (r.bottom - base) * k; if (step === nNum && go) numbers(0); }
        const result = t => { if (!res) return; res.setAttribute("width", R * ramp(t, tRes, tRes + 450) + "px"); res.style.opacity = ramp(t, tRes + 350, tRes + 750); };
        const merge = t => {
          const c = 1 - ramp(t, tMerge + 2050, tMerge + 2850); if (seg) seg.style.opacity = 1 - ramp(t, tMerge + 1750, tMerge + 2100);
          if (seg && c < 1) { seg.setAttribute("width", W * c + "px"); seg.setAttribute("height", up * c + "px"); seg.setAttribute("depth", down * c + "px"); }
          words.forEach((w, i) => { w.style.width = wide[i] * (1 - c) + "px"; w.style.opacity = ramp(t, tMerge + 2500, tMerge + 2900); });
          if (check) { check.style.width = 30 * (1 - c) + "px"; check.style.marginInlineStart = 18 * (1 - c) + "px"; q.classList.toggle("wait", !(t >= END)); } };
        const at = (n, t) => step < n ? -1e6 : step === n ? t : Infinity;     // the time as each of the three parts sees it
        const paint = t => { numbers(at(nNum, t)); result(at(nRes, t)); merge(at(nMerge, t)); };
        if (!go) { paint(Infinity); return; }
        const T = step === nMerge ? END : step === nRes ? tRes + 800 : TN, t0 = performance.now(); paint(0);
        if (step === nNum && fly) {                             // where every number lands: in the finished formula
          slots.forEach((o, i) => { if (!o.give) return; numbers(Infinity); o.f = flight(s, o.give, o.num.querySelector(".to") || o.num.firstElementChild, TEAL); });
          lanes(slots.map(o => o.f).filter(Boolean)); paint(0); }
        requestAnimationFrame(function tick() { if (run !== subRun) return; const t = performance.now() - t0; paint(t < T + 1200 ? t : Infinity); if (t < T + 1200) requestAnimationFrame(tick); });
      });
    }
    const inited = new Set();
    /* a pause inside an animation:  Deck.gate(fn, ms): the next click runs fn instead of going on to the next step.  ms: how long the part that is playing takes.
       A click before that (Guy, 2026-12-29: forward got stuck on animations) shows the finished state of the step at once, and the click after it goes on;
       only in the last moments of the part (HURRY) it waits for its end.  Gates can be nested.  Going back, or to another slide, cancels it.
       It relies on data-onstep: called again with the same step, it must show the finished state without an animation */
    let gate = null; const HURRY = 250;
    window.Deck.gate = (fn, ms = 0) => { gate = { fn, t: performance.now() + ms }; };
    function openGate() {
      const g = gate; if (!g) return false;
      const left = g.t - performance.now(), run = () => { if (gate === g) { gate = null; g.fn(); } };
      if (left <= 0) run();
      else if (left < HURRY && !g.waiting) { g.waiting = true; setTimeout(run, left); }
      else { mapped = null; show(); }                   // show() also cancels the gate
      return true;
    }
    let mapped = null;                                    // the last call of data-onstep: [slide, step]
    let show = function () {
      gate = null;
      slides.forEach((s, i) => s.classList.toggle("active", i === cur));
      const s = slides[cur];
      if (s.dataset.init && !inited.has(s)) { inited.add(s); window[s.dataset.init](s); }
      s.querySelectorAll("[data-step]").forEach(e => e.classList.toggle("shown", +e.dataset.step <= step));
      // data-until="k": gone (no space) from step k on;  data-from="k": takes no space before step k
      s.querySelectorAll("[data-until],[data-from]").forEach(e => e.classList.toggle("gone",
        (e.dataset.until !== undefined && step >= +e.dataset.until) || (e.dataset.from !== undefined && step < +e.dataset.from)));
      s.querySelectorAll(".flyer").forEach(e => e.remove());
      const mp = s.dataset.map ? +s.dataset.map.split(",")[step] : step;      // the same step of the map again: only a new line of text, the figure goes on undisturbed
      if (s.dataset.onstep && !(s.dataset.map && mapped && mapped[0] === s && mapped[1] === mp)) window[s.dataset.onstep](mp, s);
      mapped = [s, mp];
      flyAnswers(s); stores(s); substitute(s); copies(s);
      const isTitle = s.classList.contains("titlepage");
      footer.style.display = isTitle ? "none" : "";
      counter.textContent = (cur + 1) + " / " + slides.length;
      history.replaceState(null, "", "#" + (cur + 1) + "." + step);
    };
    function next() {
      if (openGate()) return;
      const max = +(slides[cur].dataset.steps || 0);
      if (step < max) step++; else if (cur < slides.length - 1) { cur++; step = 0; }
      show();
    }
    function prev() {
      if (step > 0) step--; else if (cur > 0) { cur--; step = +(slides[cur].dataset.steps || 0); }
      show();
    }
    window.Deck.go = (c, s) => { cur = c; step = s; show(); };

    /* ---------- review notes (key N): pins on the slide + general notes, saved per deck ---------- */
    const NKEY = "deckNotes:" + location.pathname;
    let notes = [];
    try { notes = JSON.parse(localStorage.getItem(NKEY) || "[]"); } catch (e) { notes = []; }
    const saveNotes = () => localStorage.setItem(NKEY, JSON.stringify(notes));
    let noteMode = false;
    const layer = document.createElement("div"); layer.id = "notesLayer"; stage.append(layer);
    const bar = document.createElement("div"); bar.id = "notesBar";
    bar.innerHTML = '<b>מצב הערות</b><span>לחצו על מקום בשקופית כדי להשאיר שם הערה</span>' +
      '<button data-a="gen">הערה כללית לשקופית</button><button data-a="save">שמור הערות לקובץ</button>' +
      '<span id="notesCount"></span><button data-a="close">סגור (N)</button>';
    document.body.append(bar);
    const slideTitle = i => { const h = slides[i].querySelector("h1, .chap"); return h ? h.textContent.trim() : ""; };
    function describe(target) {
      if (!target || !target.closest) return "";
      const t = target.closest("li, h1, .panel, .formula, .eq, td, .chap, .sub, .course");
      if (t && !t.closest(".slide:not(.active)")) return t.textContent.replace(/\s+/g, " ").trim().slice(0, 60);
      const svg = target.closest("svg");
      return svg ? "איור" : "";
    }
    function renderNotes() {
      layer.innerHTML = "";
      bar.style.display = noteMode ? "flex" : "none";
      layer.style.display = noteMode ? "block" : "none";
      document.getElementById("notesCount").textContent = notes.length ? `(${notes.length} הערות)` : "";
      if (!noteMode) return;
      const mine = notes.map((n, i) => [n, i]).filter(([n]) => n.slide === cur);
      const gen = mine.filter(([n]) => n.x == null);
      if (gen.length) {
        const box = document.createElement("div"); box.className = "noteGen";
        box.innerHTML = "<b>הערות כלליות לשקופית:</b>";
        gen.forEach(([n, i]) => { const d = document.createElement("div"); d.className = "noteItem";
          d.textContent = `(שלב ${n.step}) ${n.text}`; d.onclick = ev => { ev.stopPropagation(); edit(i); }; box.append(d); });
        layer.append(box);
      }
      let k = 0;
      mine.filter(([n]) => n.x != null).forEach(([n, i]) => {
        const p = document.createElement("div"); p.className = "notePin" + (n.step === step ? "" : " other");
        p.style.left = n.x + "px"; p.style.top = n.y + "px"; p.textContent = ++k;
        p.title = `שלב ${n.step}: ${n.text}`;
        p.onclick = ev => { ev.stopPropagation(); edit(i); };
        layer.append(p);
      });
    }
    function edit(i, fresh) {
      const n = fresh || notes[i];
      const ed = document.createElement("div"); ed.className = "noteEd";
      const x = n.x == null ? 960 : n.x, y = n.y == null ? 300 : n.y;
      ed.style.left = Math.min(Math.max(x - 300, 20), 1300) + "px";
      ed.style.top = Math.min(y + 30, 700) + "px";
      ed.innerHTML = `<div class="noteHead">שקופית ${n.slide + 1}, שלב ${n.step}${n.at ? " · " + n.at.replace(/</g, "&lt;") : ""}</div>` +
        '<textarea></textarea><div class="noteBtns"><button data-a="ok">שמור (Ctrl+Enter)</button>' +
        (fresh ? "" : '<button data-a="del">מחק</button>') + '<button data-a="cancel">ביטול (Esc)</button></div>';
      const ta = ed.querySelector("textarea"); ta.value = n.text || "";
      const close = () => { ed.remove(); renderNotes(); };
      const ok = () => { const t = ta.value.trim();
        if (fresh) { if (t) notes.push(Object.assign(n, { text: t, time: new Date().toISOString() })); }
        else if (t) n.text = t; else notes.splice(i, 1);
        saveNotes(); close(); };
      ed.addEventListener("click", ev => {
        ev.stopPropagation();
        const a = ev.target.dataset.a;
        if (a === "ok") ok(); else if (a === "cancel") close();
        else if (a === "del") { notes.splice(i, 1); saveNotes(); close(); }
      });
      ta.addEventListener("keydown", ev => {
        ev.stopPropagation();
        if (ev.key === "Enter" && ev.ctrlKey) ok(); else if (ev.key === "Escape") close();
      });
      layer.append(ed); ta.focus();
    }
    function exportNotes() {
      const lines = [`הערות למצגת: ${document.title}`, `נשמר: ${new Date().toLocaleString("he-IL")}`, ""];
      const sorted = notes.slice().sort((a, b) => a.slide - b.slide || a.step - b.step || (a.y || 0) - (b.y || 0));
      let last = -1;
      sorted.forEach(n => {
        if (n.slide !== last) { lines.push("", `=== שקופית ${n.slide + 1}: ${slideTitle(n.slide)} ===`); last = n.slide; }
        const where = n.x == null ? "כללי" : `נקודה (${Math.round(n.x)}, ${Math.round(n.y)})${n.at ? " ליד: " + n.at : ""}`;
        lines.push(`- שלב ${n.step}, ${where}: ${n.text}`);
      });
      const text = lines.join("\r\n");
      const name = "הערות - " + document.title + ".txt";
      const blob = new Blob(["﻿" + text], { type: "text/plain;charset=utf-8" });
      if (window.showSaveFilePicker) {
        window.showSaveFilePicker({ suggestedName: name, types: [{ description: "טקסט", accept: { "text/plain": [".txt"] } }] })
          .then(h => h.createWritable()).then(w => w.write(blob).then(() => w.close())).catch(() => {});
      } else {
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
      }
    }
    window.Deck.notes = () => notes;              // for reading the notes from the browser pane
    bar.addEventListener("click", ev => {
      ev.stopPropagation();
      const a = ev.target.dataset.a;
      if (a === "close") { noteMode = false; renderNotes(); }
      else if (a === "save") exportNotes();
      else if (a === "gen") edit(-1, { slide: cur, step, x: null, y: null, at: "" });
    });
    // in note mode a click on the slide opens a note there and does nothing else
    function stagePoint(e) {
      const r = stage.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * 1920, (e.clientY - r.top) / r.height * 1080];
    }
    ["pointerdown", "pointermove", "pointerup", "input", "change"].forEach(t => document.addEventListener(t, e => {
      if (noteMode && !(e.target.closest && e.target.closest("#notesBar, .noteEd, .notePin, .noteGen"))) e.stopPropagation();
    }, true));
    document.addEventListener("click", e => {
      if (!noteMode) return;
      if (e.target.closest && e.target.closest("#notesBar, .noteEd, .notePin, .noteGen")) return;
      e.stopPropagation(); e.preventDefault();
      if (layer.querySelector(".noteEd")) return;
      const [x, y] = stagePoint(e);
      const under = document.elementsFromPoint(e.clientX, e.clientY).find(t => !t.closest("#notesLayer"));
      edit(-1, { slide: cur, step, x, y, at: describe(under) });
    }, true);
    const oldShow = show;
    show = function () { oldShow(); renderNotes(); };

    document.documentElement.classList.add("laser");   // the mouse is a red dot (deck.css); key L: the usual arrow and back
    document.addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input, select, textarea")) return;
      if (/^(localhost|127\.0\.0\.1)?$/.test(location.hostname) && "nNמ".includes(e.key) && e.key.length === 1) { noteMode = !noteMode; renderNotes(); return; }
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
      else if ("pPפ".includes(e.key)) pres.classList.toggle("on");
      else if ("lLך".includes(e.key)) document.documentElement.classList.toggle("laser");
      else if ("fFכ".includes(e.key)) document.documentElement.requestFullscreen();
      else if (e.key === "Home") { cur = 0; step = 0; show(); }
    });
    document.addEventListener("click", e => {
      // check the whole path: a button that rewrites its own content leaves e.target detached from the page
      if (noteMode || e.composedPath().some(n => n.matches && n.matches(".interactive, input, button, .drag, #notesBar"))) return;
      next();
    });
    function fit() {
      const k = Math.min(innerWidth / 1920, innerHeight / 1080);
      stage.style.transform = `scale(${k}) translate(-50%, -50%)`;
    }
    addEventListener("resize", fit); fit();
    const m = location.hash.match(/^#(\d+)\.(\d+)$/);
    if (m) { cur = Math.min(slides.length - 1, +m[1] - 1); step = +m[2]; }
    show();
  });
})();
