/* The six direction exercises of chapter 2.1 ("נסו בעצמכם"): one definition for the question slide and the solution slide of deck 2.1.
   Load after deck3d.js.  Axes: x right, y up, z out of the page.  F is always computed from q, v and B, never typed in. */
window.Practice = (function () {
  const C = Math.cos(50 * Math.PI / 180), S = Math.sin(50 * Math.PI / 180);
  // ask: what is missing;  at: place of the charge;  ans: the answer under the solved panel;  tilt: opening view of the solved panel
  const EX = [
    { q: -1, v: [1, 0, 0],  B: [0, 0, 1],  ask: "F", at: [-1.8, 0, 0], ans: "הכוח מעלה" },
    { q: -1, v: [-1, 0, 0], B: [0, 0, 1],  ask: "q", at: [1.8, 0, 0], ans: "המטען שלילי" },
    { q: 1,  v: [C, -S, 0], B: [1, 0, 0],  ask: "F", at: [-1, 0, 0], tilt: [-0.6, 0.4], ans: "הכוח החוצה מהדף" },
    { q: 1,  v: [0, 1, 0],  B: [0, 0, -1], ask: "B", at: [1.8, -1.8, 0], ans: "השדה לתוך הדף" },
    { q: -1, v: [0, 1, 0],  B: [0, 0, 1],  ask: "v", at: [1.8, -1.8, 0], ans: "המהירות מעלה" },
    { q: -1, v: [0, -1, 0], B: [0, 1, 0],  ask: "F", at: [0, 1.35, 0], ans: "אין כוח" },
  ];
  const GREY = "#b4bac3", HB = 3.1;   // HB: half the length of every field arrow, the same in all six panels (Guy, 2026-12-29)
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b, k) => a.map((x, i) => x + (k === undefined ? 1 : k) * b[i]);
  const mul = (a, k) => a.map(x => x * k);
  const force = (q, v, B) => mul(cross(v, B), q);
  const steps = (lim) => { const r = []; for (let x = 0.9; x <= lim; x += 1.8) r.push(x, -x); return r; };
  function drawB(v, ex, hx, hy, known) {
    const o = { width: 0.035, head: 0.24, color: GREY };
    if (ex.B[2]) for (const x of steps(hx)) for (const y of steps(hy)) {
      if (known) v.arrow([x, y, -HB * ex.B[2]], [x, y, HB * ex.B[2]], o);
      else if (v.t3) v.t3.sprite("ring", GREY, [x, y, 0], 0.4); else { const [px, py] = v.p([x, y, 0]); el("circle", { cx: px, cy: -py, r: 0.18, fill: "none", stroke: GREY, "stroke-width": 0.03 }, v.g); }
    }
    else for (const z of [-1.8, 0, 1.8]) for (const u of steps(ex.B[0] ? hy : hx))
      v.arrow(ex.B[0] ? [-HB * ex.B[0], u, z] : [u, -HB * ex.B[1], z], ex.B[0] ? [HB * ex.B[0], u, z] : [u, HB * ex.B[1], z], o);
  }
  // a vector from the charge, with its name beside it, 1.8 from the charge: midway between the field symbols; farther off above or below an arrow, where the letter is taller.  at: another place for the name
  function vector(v, r, d, len, name, side, color, at) {
    v.arrow(add(r, d, 0.3), add(r, d, 0.3 + len), { width: 0.075, head: 0.36, color });
    v.label(at ? add(r, at) : add(add(r, d, 1.8), side, 0.5 + 0.24 * Math.abs(side[1])), VEC(name), 0.85, color);
  }
  function unknownCharge(v, r) {
    const [x, y] = v.p(r); if (v.t3) v.t3.ball(r, 0.32, "#fff", "#2b2b2b"); else el("circle", { cx: x, cy: -y, r: 0.32, fill: "#fff", stroke: "#2b2b2b", "stroke-width": 0.05 }, v.g);
    mathLabel(v.g, x, y, "<mo>?</mo>", 0.6);
  }
  /* st: { hx, hy, solved, r (the charge), len (of v), bAt } */
  function scene(v, ex, st) {
    const has = k => st.solved || ex.ask !== k, F = force(ex.q, ex.v, ex.B), Fn = Math.hypot(...F);
    drawB(v, ex, st.hx, st.hy, has("B"));
    v.label(st.bAt, VEC("B"), 0.85, "#6b7280");
    const away = Fn > 0.01 ? mul(F, -1 / Fn) : [1, 0, 0];
    if (has("v")) vector(v, st.r, ex.v, st.len, "v", away, undefined, ex.B[0] ? [2.3, -1.85, 0] : null);
    if (has("F") && Fn > 0.01) vector(v, st.r, mul(F, 1 / Fn), st.len * 0.85, "F", mul(ex.v, -1), has("q") ? fCol(ex.q) : undefined);
    if (has("q")) dot3D(v, st.r, ex.q, 0.32); else unknownCharge(v, st.r);
  }
  const bSmall = ex => ex.B[0] ? [2.7, 1.8, 0] : ex.B[1] ? [1.8, 2.5, 0] : [1.8, 2.7, 0];
  const cap = ex => {
    const q = ex.ask === "q" ? "" : `<mi>q</mi><mo>${ex.q > 0 ? "&gt;" : "&lt;"}</mo><mn>0</mn><mo>,</mo><mspace width="0.6em"/>`;
    const perp = ex.ask === "B" || ex.ask === "v" ? `${VEC("v")}<mo>&#x22A5;</mo>${VEC("B")}<mo>,</mo><mspace width="0.6em"/>` : "";
    return `<math>${q}${perp}${ex.ask === "q" ? "<mi>q</mi><mo>&gt;</mo><mn>0</mn><mo>?</mo><mspace width='0.7em'/><mi>q</mi><mo>&lt;</mo><mn>0</mn><mo>?</mo>" : VEC(ex.ask) + "<mo>=</mo><mo>?</mo>"}</math>`;
  };
  // the six panels, (1) on the right.  solved: with the missing part drawn and the answer in words.  Only the solved figures can be turned (Guy, 2026-12-30)
  function grid(box, solved) {
    EX.forEach((ex, k) => {
      const c = document.createElement("div"); c.className = solved ? "pcell" : "pcell interactive"; box.append(c);
      const svg = el("svg", { viewBox: "-3.7 -3.4 7.4 6.8", class: solved ? "drag interactive pfig" : "pfig", style: solved ? "" : "pointer-events:none" }, c), [yaw, pitch] = solved && ex.tilt || [0, 0];
      view3D(svg, yaw, pitch, 1, v => scene3(v, () => scene(v, ex, { hx: 3.4, hy: 3.1, solved, r: ex.at, len: 2.4, bAt: bSmall(ex) }))).redraw();
      const t = document.createElement("div"); t.className = "figcap pcap";
      t.innerHTML = `<span>(${k + 1})</span>` + (solved ? `<b dir="rtl">${ex.ans}</b>` : cap(ex)); c.append(t);
    });
  }
  return { EX, force, grid };
})();
