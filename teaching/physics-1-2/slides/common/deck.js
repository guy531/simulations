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
    const tp = document.querySelector(".titlepage");
    if (tp && document.body.dataset.author && !tp.querySelector(".author")) {
      const a = document.createElement("div"); a.className = "author"; a.textContent = document.body.dataset.author; tp.append(a);
    }
    if (tp && !tp.querySelector(".logo")) {             // Open University logo (vector), top left of the title slide
      const l = document.createElement("img"); l.className = "logo"; l.src = BASE + "logo_op.svg"; l.alt = ""; tp.append(l);
    }

    const slides = [...document.querySelectorAll(".slide")];
    let cur = 0, step = 0;
    const inited = new Set();
    let show = function () {
      slides.forEach((s, i) => s.classList.toggle("active", i === cur));
      const s = slides[cur];
      if (s.dataset.init && !inited.has(s)) { inited.add(s); window[s.dataset.init](s); }
      s.querySelectorAll("[data-step]").forEach(e => e.classList.toggle("shown", +e.dataset.step <= step));
      // data-until="k": gone (no space) from step k on;  data-from="k": takes no space before step k
      s.querySelectorAll("[data-until],[data-from]").forEach(e => e.classList.toggle("gone",
        (e.dataset.until !== undefined && step >= +e.dataset.until) || (e.dataset.from !== undefined && step < +e.dataset.from)));
      if (s.dataset.onstep) window[s.dataset.onstep](step, s);
      const isTitle = s.classList.contains("titlepage");
      footer.style.display = isTitle ? "none" : "";
      counter.textContent = (cur + 1) + " / " + slides.length;
      history.replaceState(null, "", "#" + (cur + 1) + "." + step);
    };
    function next() {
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

    document.addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input, select, textarea")) return;
      if (/^(localhost|127\.0\.0\.1)?$/.test(location.hostname) && "nNמ".includes(e.key) && e.key.length === 1) { noteMode = !noteMode; renderNotes(); return; }
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
      else if ("pPפ".includes(e.key)) pres.classList.toggle("on");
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
