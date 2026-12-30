/* Shared 3D and simulation helpers for the lecture decks (moved out of deck 2.1 on 2026-12-24).
   Load after deck.js. */
const { el, mathLabel, arrow, intoPage, outOfPage, charge, svgPoint, M } = Deck;
const VEC = s => M.vec(s);
const isActive = id => document.getElementById(id).closest(".slide").classList.contains("active");
const ticks = [];                                  // per-frame animations of the deck
(function loop(t) { ticks.forEach(f => f(t)); requestAnimationFrame(loop); })(0);
const polyD = pts => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(3) + " " + (-p[1]).toFixed(3)).join(" ");
const fCol = sign => sign > 0 ? "var(--pos)" : "var(--neg)";   // force: red for +, blue for -
// one button that flips the sign of the charge and shows the current one
function signToggle(id, get, set) {
  const b = document.getElementById(id);
  const paint = () => { b.innerHTML = get() > 0 ? '<span class="qi pos">+</span>' : '<span class="qi neg">&#x2212;</span>'; };
  b.title = "החלפת סימן המטען";
  b.onclick = () => { set(-get()); paint(); };
  paint();
  return paint;
}

/* ---------- 3D helper (orthographic, drag to rotate) ---------- */
// every 3D figure turns the same way: the near side follows the mouse, about the vertical of the screen and about its horizontal
// while it turns the mouse is not shown (Guy, 2026-12-29: hidden, not locked in place)
const FROM_ABOVE = Math.PI / 3;
function dragTurn(svg, v) {
  let last = null, flip = 1, from = null;
  const hide = on => document.documentElement.classList.toggle("turning", on);      // class in deck.css
  svg.addEventListener("pointerdown", e => { last = [e.clientX, e.clientY]; from = last; svg.setPointerCapture(e.pointerId); cancelAnimationFrame(v.turning);
    flip = Math.cos(v.pitch) < 0 ? -1 : 1; });     // upside down: without this a drag to the right would turn it to the left
  svg.addEventListener("pointermove", e => {
    if (!last) { if (v.giz) svg.style.cursor = gizmoAt(v, svgPoint(svg, e)) < 0 ? "" : "pointer"; return; }
    if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 4) return;      // still a click, not a drag
    if (from) hide(true);
    from = null;
    const w = v.level && v.level.redraw ? v.level : v;                  // a hand locked to a level figure (hand.level = the figure): dragging it turns the figure
    w.yaw += flip * (e.clientX - last[0]) * 0.008;
    w.pitch += (e.clientY - last[1]) * 0.008;      // no limit: the figure turns all the way round (360 degrees)
    if (w.level) w.pitch = Math.max(0, Math.min(w.above || FROM_ABOVE, w.pitch));  // v.above: another limit from above.  v.level: an apparatus that stands on a floor: from eye level up to 60 degrees above, never from below
    if (w.sides) w.yaw = Math.max(-w.sides, Math.min(w.sides, w.yaw));  // v.sides: the largest turn to each side (radians), so that a level apparatus does not look sloped (Guy, 2026-12-30)
    last = [e.clientX, e.clientY]; w.redraw();
  });
  svg.addEventListener("pointerup", e => { const i = from && v.giz ? gizmoAt(v, svgPoint(svg, e)) : -1; if (i >= 0) faceAxis(v, i); });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) svg.addEventListener(t, () => { if (last) hide(false); last = null; });
}
// a click on a letter of the gizmo (as in a 3D editor): the figure turns until this axis points exactly at the viewer;  a second click: from the other side
function gizmoAt(v, [x, y]) {                      // the axis under the mouse, or -1
  const { ox, oy, A } = v.giz; let best = -1, min = 0.42;
  A.forEach((a, i) => { const [lx, ly] = a.at, k = a.flat ? Math.max(0.3, Math.min(1, ((x - ox) * a.x + (y - oy) * a.y) / a.len ** 2)) : 0;
    const d = Math.min(Math.hypot(x - lx, y - ly), Math.hypot(x - ox - k * a.x, y - oy - k * a.y) + 0.12); if (d < min) { min = d; best = i; } });
  return best;
}
function faceAxis(v, i) {
  const c = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v.dir), now = [0, 1, 2].map(k => c.map(q => q[k])), s = now[2][i] > 0.999 ? -1 : 1;
  const t = [0, 0, 0], u = [0, 0, 0]; t[i] = s; if (i === 1) u[2] = -s; else u[1] = 1;       // y stays up;  looking along y, z points down the page
  const goal = [[u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], u, t];
  const set = b => { Object.assign(v, { base: b, yaw: 0, pitch: 0, roll: 0 }); v.redraw(); }, T = window.THREE;
  cancelAnimationFrame(v.turning); if (!T) return set(goal);
  const quat = b => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(...b[0], 0, ...b[1], 0, ...b[2], 0, 0, 0, 0, 1)), p = quat(now), q = quat(goal), t0 = performance.now();
  const go = time => { const f = Math.max(0, Math.min(1, (time - t0) / 600)); if (f >= 1) return set(goal);
    const e = new T.Matrix4().makeRotationFromQuaternion(p.clone().slerp(q, f * f * (3 - 2 * f))).elements; set([0, 1, 2].map(r => [e[r], e[r + 4], e[r + 8]])); v.turning = requestAnimationFrame(go); };
  v.turning = requestAnimationFrame(go);
}
const HEAD_ON = 0.08;                              // sine of the angle to the line of sight below which an arrow becomes a cross / dot in a circle: less than 5 degrees (Guy: only when it is almost exactly end-on)
function view3D(svg, yaw, pitch, scale, draw) {
  const v = { yaw, pitch, scale, svg, g: el("g", {}, svg) };
  v.rot = ([x, y, z]) => {                         // -> [x, y (up), depth (towards the viewer)]
    if (v.base) [x, y, z] = v.base.map(r => r[0] * x + r[1] * y + r[2] * z);
    const ca = Math.cos(v.yaw), sa = Math.sin(v.yaw), cb = Math.cos(v.pitch), sb = Math.sin(v.pitch);
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const Y = y * cb - z1 * sb, cr = Math.cos(v.roll || 0), sr = Math.sin(v.roll || 0);   // roll = turn in the screen plane
    return [(x1 * cr - Y * sr) * v.scale, (x1 * sr + Y * cr) * v.scale, y * sb + z1 * cb];
  };
  v.dir = p => { const r = v.rot(p); return [r[0] / v.scale, r[1] / v.scale, r[2]]; };   // unscaled
  v.p = pt => { const r = v.rot(pt); return [r[0], r[1]]; };
  // start from any orientation (also a tilted one), and still turn about the vertical and the horizontal of the screen
  v.setPose = (yaw, pitch, roll) => {
    v.base = null; Object.assign(v, { yaw, pitch, roll: roll || 0 });
    const c = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v.dir);
    v.base = [0, 1, 2].map(i => c.map(q => q[i])); v.yaw = v.pitch = v.roll = 0;
  };
  // an arrow.  A field line seen end-on becomes a cross in a circle (tail) or a dot in a circle (tip), at its middle.
  // Field lines are the thin arrows (width < 0.05) and the long ones; a vector drawn from a charge or a wire (v, F, B, I) always stays an arrow (Guy, note 112).
  // opt.plain: a dimension line, never a symbol
  v.arrow = (a, b, opt) => {
    opt = opt || {};
    if (v.t3) return v.t3.arrow(a, b, opt);
    if (v.q) return record(v, { a, b, r: (opt.width || 0.06) / 2, thin: opt.width < 0.05 }, () => v.arrow(a, b, opt));
    const [x1, y1] = v.p(a), [x2, y2] = v.p(b), L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const thin = (opt.width || 0.06) < 0.05, field = !opt.plain && L > 1e-6 && (thin || L > 5);
    if (!field || Math.hypot(x2 - x1, y2 - y1) / v.scale >= HEAD_ON * L) return arrow(v.g, x1, y1, x2, y2, opt);
    return (v.dir(b)[2] > v.dir(a)[2] ? outOfPage : intoPage)(v.g, (x1 + x2) / 2, (y1 + y2) / 2, thin ? 0.18 : 0.24, opt.color);
  };
  v.label = (pt, m, size, color) => { if (v.q) return record(v, { top: true }, () => v.label(pt, m, size, color));
    const [x, y] = v.p(pt); return mathLabel(v.g, x, y, m, size, color); };
  v.line = (a, b, attrs) => { if (v.t3) return v.t3.line(a, b, attrs); if (v.q) return record(v, { a, b, r: (attrs["stroke-width"] || 0.05) / 2, thin: attrs["stroke-width"] < 0.05 }, () => v.line(a, b, attrs));
    const [x1, y1] = v.p(a), [x2, y2] = v.p(b);
    return el("line", Object.assign({ x1, y1: -y1, x2, y2: -y2 }, attrs), v.g); };
  v.poly = (pts3, attrs) => v.t3 ? pts3.slice(1).forEach((p, i) => v.t3.line(pts3[i], p, attrs)) : v.q ? record(v, { a: pts3[0], b: pts3[pts3.length - 1], r: (attrs["stroke-width"] || 0.05) / 2 }, () => v.poly(pts3, attrs)) : el("path", Object.assign({ d: polyD(pts3.map(v.p)) }, attrs), v.g);
  v.redraw = () => { v.g.innerHTML = ""; draw(v); };
  dragTurn(svg, v);
  return v;
}
// axes that turn with the view, drawn at a fixed spot of the figure (inside scene3 with three.js, like the rest of the figure)
function gizmo(v, ox, oy, L) {
  const c = "#8a8f99", k = v.scale, E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v.dir);
  const at = (x, y, z) => E.map(e => (e[0] * x + e[1] * y + e[2] * z) / k);          // the 3D point that is seen at (x, y) of the figure;  z: towards the viewer
  const A = ["x", "y", "z"].map((n, i) => { const [x, y, z] = E[i].map(q => q * L), len = Math.hypot(x, y); return { n, x, y, z, len, flat: len > HEAD_ON * L }; });
  v.giz = { ox, oy, A };
  for (const a of A) {
    if (v.t3) { if (a.flat) v.t3.arrow(at(ox, oy, 20), at(ox + a.x, oy + a.y, 20 + a.z), { width: 0.045 / k, head: 0.24 / k, color: c, plain: true });
      else v.t3.sprite(a.z > 0 ? "out" : "into", c, at(ox, oy, 20 + L), 0.374 / k); }
    else if (a.flat) arrow(v.g, ox, oy, ox + a.x, oy + a.y, { width: 0.045, head: 0.24, color: c });
    else (a.z > 0 ? outOfPage : intoPage)(v.g, ox, oy, 0.17, c);
  }
  A.forEach(a => {
    // an axis seen end-on gets its letter on the side away from the two other axes, so it never lies on an arrow
    const o = A.reduce((s, b) => b === a ? s : [s[0] + b.x, s[1] + b.y], [0, 0]), h = Math.hypot(...o) || 1;
    const x = a.flat ? a.x * 1.3 : -o[0] / h * 0.5, y = a.flat ? a.y * 1.3 : -o[1] / h * 0.5;
    a.at = [ox + x, oy + y]; mathLabel(v.g, ...a.at, `<mi>${a.n}</mi>`, 0.5, c);
  });
}
function dot3D(v, pt, sign, r) { if (v.t3) return v.t3.dot(pt, sign, r || 0.28); if (v.q) return record(v, { a: pt, b: pt, r: r || 0.28 }, () => dot3D(v, pt, sign, r));
  const [x, y] = v.p(pt); charge(v.g, x, y, r || 0.28, sign); }
function circle3D(c, r, axis, n) {                 // points of a circle around the given axis ("x" or "z")
  const pts = [];
  for (let k = 0; k <= (n || 48); k++) {
    const a = 2 * Math.PI * k / (n || 48), u = r * Math.cos(a), w = r * Math.sin(a);
    pts.push(axis === "x" ? [c[0], c[1] + u, c[2] + w] : [c[0] + u, c[1] + w, c[2]]);
  }
  return pts;
}

const PLAY_ICON = on => on
  ? '<svg viewBox="0 0 22 22"><rect x="4" y="3" width="5" height="16" rx="1" fill="currentColor"/><rect x="13" y="3" width="5" height="16" rx="1" fill="currentColor"/></svg>'
  : '<svg viewBox="0 0 22 22"><path d="M6 3 L19 11 L6 19 Z" fill="currentColor"/></svg>';
function inPoly([x, y], poly) {                   // is the 2D point inside the polygon (ray casting)
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function hull(P) {                                 // convex hull (monotone chain) of 2D points
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/* ---------- right-hand rule overlay on the handout hand ---------- */
const HW = 283.46, HH = 221.29;
function handOverlay(o, mirror, size, current) {   // current: the index finger shows I (no moving charge)
  o.innerHTML = "";
  const P = (fx, fy) => [(mirror ? 1 - fx : fx) * HW, fy * HH];
  const A = (a, b, color) => arrow(o, ...P(...a), ...P(...b), { width: 1.7, head: 10, color });
  const fc = fCol(mirror ? -1 : 1);
  A([0.25, 0.775], [0.04, 0.775]); mathLabel(o, ...P(-0.03, 0.775), current ? "<mi>I</mi>" : VEC("v"), size);      // just above the index finger
  if (!current) charge(o, ...P(0.28, 0.775), 9, mirror ? -1 : 1);                                        // the moving charge, at the tail of v
  A([0.235, 0.29], [0.07, 0.13]); mathLabel(o, ...P(0.03, 0.06), VEC("B"), size);
  A([0.435, 0.77], [0.435, 0.98], fc); mathLabel(o, ...P(0.385, 0.97), VEC("F"), size, fc);
}


/* ---------- added for deck 2.3 ---------- */
// a wire: a cylinder between two points, seen from any side.  opt: fill, opacity, stroke, sw
function wire3D(v, a, b, r, opt) {
  if (v.q) return record(v, { a, b, r }, () => wire3D(v, a, b, r, opt));
  opt = Object.assign({ fill: "#d9a066", opacity: 1, stroke: "#8a5a2b", sw: 0.04 }, opt);
  if (v.t3) return v.t3.wire(a, b, r, opt);
  const d = [0, 1, 2].map(i => b[i] - a[i]), L = Math.hypot(...d) || 1, u = d.map(x => x / L);
  const t = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let e1 = cross(u, t); const n = Math.hypot(...e1); e1 = e1.map(x => x / n); const e2 = cross(u, e1);
  const ring = c => { const pts = []; for (let k = 0; k <= 36; k++) { const w = k * Math.PI / 18;
    pts.push(c.map((x, i) => x + r * (Math.cos(w) * e1[i] + Math.sin(w) * e2[i]))); } return pts.map(v.p); };
  const A = ring(a), B = ring(b), at = { fill: opt.fill, "fill-opacity": opt.opacity, stroke: opt.stroke, "stroke-width": opt.sw, "stroke-linejoin": "round" };
  el("path", Object.assign({ d: polyD(hull(A.concat(B))) + " Z" }, at), v.g);
  const near = v.dir(u)[2] > 0 ? B : A;            // the end that faces the viewer
  el("path", Object.assign({ d: polyD(near) + " Z" }, at), v.g);
}
// a uniform field into the page (-z): crosses in circles seen head-on, dots from behind, arrows from any other side
function fieldIntoPage(v, xs, ys, h, color) {
  const f = v.dir([0, 0, -1]), headOn = !v.q && !v.t3 && Math.hypot(f[0], f[1]) < HEAD_ON;
  for (const x of xs) for (const y of ys) {
    if (headOn) { const [px, py] = v.p([x, y, 0]); (f[2] < 0 ? intoPage : outOfPage)(v.g, px, py, 0.18, color); }
    else v.arrow([x, y, h], [x, y, -h], { width: 0.03, head: 0.22, color });
  }
}
/* a formula turns into the next one: symbols with the same data-k fly from their old place to the new one, the rest fades.
   from, to: <math> elements;  keys: the data-k values that fly;  extra: { key: element } = symbols that come from another formula (teal);
   out: elements of `from` that are being replaced (turn teal first);  keep: the old formula stays in place.  done() runs at the end */
function morphEq(sec, from, to, { keys, extra = {}, out = [], keep = false, alive = () => true, done }) {
  const TEAL = "#1f6f8b", k = 1920 / document.getElementById("stage").getBoundingClientRect().width;
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const at = (t, fn) => setTimeout(() => { if (alive()) fn(); }, t);
  const find = (m, key) => m.querySelector(`[data-k="${key}"]`), ghosts = [];
  const ghost = (src, dst, color) => {
    const f = document.createElement("div"), [x, y] = mid(src), [tx, ty] = mid(dst); f.className = "flyer";
    f.style.cssText = `position:absolute; left:0; top:0; font-size:${getComputedStyle(src).fontSize}; line-height:1; z-index:5; pointer-events:none; opacity:0;` +
      `transition: transform 1.3s ease-in-out; ${color ? "color:" + color : ""}`;
    f.innerHTML = "<math>" + src.outerHTML + "</math>"; f.querySelectorAll("[style]").forEach(e => e.removeAttribute("style")); f.firstChild.style.fontSize = getComputedStyle(src).fontSize; sec.append(f);      // an exponent keeps its small size
    const [cx, cy] = mid(f.firstChild.firstElementChild);
    f.style.left = (x - cx) * k + "px"; f.style.top = (y - cy) * k + "px";
    f.go = () => { f.style.transform = `translate(${(tx - x) * k}px, ${(ty - y) * k}px)`; };
    ghosts.push(f);
  };
  to.style.transition = "none"; to.style.opacity = 0; from.style.transition = "none"; from.style.opacity = 1;
  for (const key of keys) ghost(find(from, key), find(to, key));
  for (const key in extra) ghost(extra[key], find(to, key), TEAL);
  const marked = out.concat(Object.values(extra));
  marked.forEach(e => { e.style.transition = "color .4s"; e.style.color = TEAL; });
  const t0 = marked.length ? 900 : 100;            // first the exchanged symbols light up, then everything moves
  at(t0, () => { ghosts.forEach(f => { f.style.opacity = 1; }); if (!keep) { from.style.transition = "opacity .5s"; from.style.opacity = 0; } });
  at(t0 + 60, () => ghosts.forEach(f => f.go()));
  at(t0 + 1300, () => { to.style.transition = "opacity .4s"; to.style.opacity = 1; });
  at(t0 + 1750, () => { ghosts.forEach(f => f.remove()); marked.forEach(e => { e.style.color = ""; }); if (done) done(); });
}

// a red slash drawn across a symbol of a formula (class "strike"); delay in ms, < 0 = already there
/* struck-out symbols leave the formula and it closes up over them (Guy, 2026-12-29): the symbols and their strikes fade, then their width shrinks to 0.
   ms = 0: at once.  putBack(root) undoes it */
function dropOut(sec, els, ms = 0, alive = () => true) {
  const k = 1920 / document.getElementById("stage").getBoundingClientRect().width;
  const P = els.map(e => { let p = e.parentNode; if (!p.matches("mpadded.drop")) { p = document.createElementNS("http://www.w3.org/1998/Math/MathML", "mpadded"); p.setAttribute("class", "drop"); e.replaceWith(p); p.append(e); }
    return [p, p.getBoundingClientRect().width * k]; });
  const set = (o, w) => P.forEach(([p, w0]) => { p.style.opacity = o; p.setAttribute("width", w0 * w + "px"); }), S = sec.querySelectorAll(".strike");
  if (!ms) { S.forEach(f => f.remove()); return set(0, 0); }
  const t0 = performance.now(), ramp = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  requestAnimationFrame(function tick() {
    if (!alive()) return;
    const f = (performance.now() - t0) / ms, o = 1 - ramp(f, 0, 0.45); set(o, 1 - ramp(f, 0.4, 1)); S.forEach(e => { e.style.opacity = o; });
    if (f < 1) requestAnimationFrame(tick); else S.forEach(e => e.remove());
  });
}
const putBack = root => root.querySelectorAll("mpadded.drop").forEach(p => { p.removeAttribute("width"); p.removeAttribute("style"); });
function strikeOut(sec, src, delay) {
  const k = 1920 / document.getElementById("stage").getBoundingClientRect().width, s = sec.getBoundingClientRect(), r = src.getBoundingClientRect();
  const w = r.width * k + 6, h = r.height * k + 6, L = Math.hypot(w, h);
  const g = document.createElementNS("http://www.w3.org/2000/svg", "svg"); g.setAttribute("class", "strike"); g.setAttribute("viewBox", `0 0 ${w} ${h}`);
  g.style.cssText = `position:absolute; left:${(r.left - s.left) * k - 3}px; top:${(r.top - s.top) * k - 3}px; width:${w}px; height:${h}px; overflow:visible; pointer-events:none; z-index:6;`;
  const ln = el("line", { x1: 0, y1: h, x2: w, y2: 0, stroke: "#c0392b", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-dasharray": L, "stroke-dashoffset": delay < 0 ? 0 : L }, g);
  ln.style.transition = "stroke-dashoffset 0.45s ease-out"; sec.append(g);
  if (delay >= 0) setTimeout(() => ln.setAttribute("stroke-dashoffset", 0), delay);
  return g;
}

/* USE THIS for every strike-out: the symbols are struck out one after the other, and at once, without a click, they vanish and the formula closes up
   (Guy, 2026-12-29).  next: what the next click starts (may be left out) */
function strikeAway(sec, els, alive, next) {
  const gap = els.length > 2 ? 350 : 500, t = 100 + gap * (els.length - 1) + 450 + 250;
  els.forEach((e, i) => strikeOut(sec, e, 100 + gap * i));
  setTimeout(() => { if (alive()) dropOut(sec, els, 900, alive); }, t);
  if (next) Deck.gate(() => { if (alive()) next(); }, t + 900);
}

/* ---------- the right order of drawing, from every side ----------
   depthScene(v, () => { ... }): everything drawn inside with v.arrow, v.line, v.poly, wire3D, dot3D, box3D, fieldIntoPage is collected first,
   and then painted so that the nearer thing hides the farther one, whichever way the figure is turned.  Labels always come on top.
   USE IT FOR EVERY 3D FIGURE with more than one body: a fixed drawing order is right from one side only (Guy, 2026-12-27) */
function record(v, item, draw) { v.q.push(Object.assign(item, { g: v.g, draw })); return null; }
// the same with three.js (common/three3d.js), which needs no sorting at all: use it for new figures.  Falls back to depthScene when three.js is not there
function scene3(v, f) { window.scene3D ? window.scene3D(v, f) : depthScene(v, f); }
function depthScene(v, f) {
  const q = v.q = [], g0 = v.g; f(); v.q = null;
  const paint = it => { v.g = it.g && it.g !== g0 ? el("g", { opacity: it.g.getAttribute("opacity") }, g0) : g0; it.draw(); v.g = g0; };
  paintByDepth(v, q.filter(i => !i.top).map(i => Object.assign({}, i, { draw: () => paint(i) }))); q.filter(i => i.top).forEach(paint);
}
// item: { a, b: its ends, r: its radius } for a straight thing, or { min, max } for a box with edges along the axes;  draw.
// When nothing can be said about two items (no crossing, touching, one inside the other), the order of the list is kept
function paintByDepth(v, items) {
  const toAxis = (P, i) => { const d = [0, 1, 2].map(k => i.b[k] - i.a[k]), w = [0, 1, 2].map(k => P[k] - i.a[k]), L = d.reduce((s, x) => s + x * x, 0);
    const t = L < 1e-9 ? 0 : Math.max(0, Math.min(1, d.reduce((s, x, k) => s + x * w[k], 0) / L)); return Math.hypot(...w.map((x, k) => x - t * d[k])); };
  const inside = (i, j) => i.r < j.r && toAxis(i.a, j) < j.r && toAxis(i.b, j) < j.r;
  // a small thing inside a bigger one and after it in the list (a charge in a wire) is painted together with it: ordered alone, it would blink while it moves
  const kids = new Map();
  items.forEach((c, k) => { if (!c.a) return; let o = null;
    for (let q = 0; q < k; q++) { const w = items[q]; if (w.a && inside(c, w) && (!o || w.r > o.r)) o = w; }
    if (o) kids.set(c, o); });
  const root = c => { while (kids.has(c)) c = kids.get(c); return c; };
  if (kids.size) items = items.filter(i => !kids.has(i)).map(i => { const own = [...kids.keys()].filter(c => root(c) === i);
    return own.length ? Object.assign({}, i, { draw: () => { i.draw(); own.forEach(c => c.draw()); } }) : i; });

  const n = items.length, S = items.map(i => i.a && [v.rot(i.a), v.rot(i.b)]), ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(d => v.dir(d)[2]);
  const lerp = ([p, q], t) => p.map((x, k) => x + (q[k] - x) * t), D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const near = (P, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; return L < 1e-6 ? 0.5 : Math.max(0, Math.min(1, ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / L)); };
  const cross = (A, B) => {                        // the parameters of the closest points on the screen
    const px = A[1][0] - A[0][0], py = A[1][1] - A[0][1], qx = B[1][0] - B[0][0], qy = B[1][1] - B[0][1], den = px * qy - py * qx;
    if (Math.abs(den) > 1e-6) { const ex = B[0][0] - A[0][0], ey = B[0][1] - A[0][1], t = (ex * qy - ey * qx) / den, u = (ex * py - ey * px) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [t, u]; }
    const c = [[0, near(A[0], B)], [1, near(A[1], B)], [near(B[0], A), 0], [near(B[1], A), 1]];
    return c.reduce((m, x) => D(lerp(A, x[0]), lerp(B, x[1])) < D(lerp(A, m[0]), lerp(B, m[1])) - 1e-6 ? x : m);
  };
  const box = i => i.min ? i : { min: i.a.map((x, k) => Math.min(x, i.b[k]) - (x === i.b[k] ? i.r : 0)), max: i.a.map((x, k) => Math.max(x, i.b[k]) + (x === i.b[k] ? i.r : 0)) };
  // do the two overlap on the screen?  (otherwise their order must not count: it only makes false circles A < B < C < A)
  const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(d => v.p(d)), O = v.p([0, 0, 0]).map(x => x || 0), axes = E.map(e => [e[0] - O[0], e[1] - O[1]]);
  const corners = items.map((i, n) => i.a ? S[n] : [0, 1, 2, 3, 4, 5, 6, 7].map(k => v.p([0, 1, 2].map(q => (k >> q & 1 ? i.max : i.min)[q]))));
  const overlap = (I, J) => {
    const P = corners[items.indexOf(I)], Q = corners[items.indexOf(J)], m = ((I.r || 0) + (J.r || 0)) * v.scale - 0.01, dirs = axes.slice();
    for (const X of [I, J]) if (X.a) { const c = X === I ? P : Q; dirs.push([c[1][0] - c[0][0], c[1][1] - c[0][1]]); }
    for (const [x, y] of dirs) { const L = Math.hypot(x, y); if (L < 1e-6) continue;
      for (const w of [[-y / L, x / L], [x / L, y / L]]) { const f = c => c[0] * w[0] + c[1] * w[1], p = P.map(f), q = Q.map(f);
        if (Math.min(...p) > Math.max(...q) + m || Math.min(...q) > Math.max(...p) + m) return false; } }
    return true;
  };
  // a slanted line and a box that no plane along the axes separates: from points of the line look along the line of sight. 1: the line is in front
  const through = (I, B) => { let s = 0;
    for (let k = 0; k <= 24; k++) { const P = lerp([I.a, I.b], k / 24); let lo = -1e9, hi = 1e9;
      for (let q = 0; q < 3; q++) { if (Math.abs(ax[q]) < 1e-6) { if (P[q] < B.min[q] || P[q] > B.max[q]) lo = 1e10; continue; }
        const t = [(B.min[q] - P[q]) / ax[q], (B.max[q] - P[q]) / ax[q]]; lo = Math.max(lo, Math.min(...t)); hi = Math.min(hi, Math.max(...t)); }
      if (lo < hi) s += lo + hi > 0 ? -1 : 1; }
    return Math.sign(s); };
  // two straight things that touch (an arrow that starts on a wire): where they still overlap on the screen away from the joint, the nearer one is in front
  const leave = (I, J, A, B, m) => { let lo = 0, hi = 0;
    for (let k = 0; k <= 24; k++) { const P = lerp(A, k / 24), Q = lerp(B, k / 24), P1 = lerp(B, near(P, B)), Q1 = lerp(A, near(Q, A));
      for (const [x, y] of [[P, P1], [Q1, Q]]) if (D(x, y) <= m) { lo = Math.min(lo, y[2] - x[2]); hi = Math.max(hi, y[2] - x[2]); } }
    const e = Math.max(I.r, J.r) + 0.02; return hi > e && lo > -e ? hi : lo < -e && hi < e ? lo : null; };
  const order = (i, j) => {                        // > 0: j is in front of i;  < 0: behind;  0: does not matter
    const I = items[i], J = items[j];
    if (I.thin && J.thin) return 0;
    if ((I.min || J.min) && !overlap(I, J)) return 0;
    if (I.min || J.min) {                          // planes between the two: the one on the viewer's side is in front
      const A = box(I), B = box(J); let s = 0;
      for (let k = 0; k < 3; k++) { const o = B.min[k] >= A.max[k] - 0.01 ? ax[k] : A.min[k] >= B.max[k] - 0.01 ? -ax[k] : 0;
        if (Math.abs(o) < 1e-3) continue; if (s && Math.sign(o) !== s) return 0; s = Math.sign(o); }   // opposite answers: they do not overlap on the screen
      return s || (I.a ? -through(I, J) : J.a ? through(J, I) : 0) || null;
    }
    const m = (I.r + J.r) * v.scale + 0.03, a = S[i], b = S[j];                  // far apart on the screen: nothing to decide
    for (let k = 0; k < 2; k++) if (Math.min(a[0][k], a[1][k]) > Math.max(b[0][k], b[1][k]) + m || Math.min(b[0][k], b[1][k]) > Math.max(a[0][k], a[1][k]) + m) return 0;
    if (inside(I, J) || inside(J, I)) return null; // as in the list
    const [t, u] = cross(S[i], S[j]), P = lerp(S[i], t), Q = lerp(S[j], u);
    return D(P, Q) > m ? 0 : Math.abs(P[2] - Q[2]) < 0.04 ? leave(I, J, S[i], S[j], m) : Q[2] - P[2];
  };
  // null: they touch, so the order of the list is only preferred, and gives way to a real order
  const after = items.map(() => []), wait = items.map(() => 0), soft = items.map(() => []), hold = items.map(() => 0), done = items.map(() => false);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const o = order(i, j); if (o === null) { soft[i].push(j); hold[j]++; } else if (o > 0) { after[i].push(j); wait[j]++; } else if (o < 0) { after[j].push(i); wait[i]++; } }
  for (let c = 0; c < n; c++) { let k = done.findIndex((d, i) => !d && wait[i] <= 0 && hold[i] <= 0); if (k < 0) k = done.findIndex((d, i) => !d && wait[i] <= 0); if (k < 0) { paintByDepth.circles = (paintByDepth.circles || 0) + 1; paintByDepth.stuck = [items.filter((x, i) => !done[i]), order, items]; for (let i = 0; i < n; i++) if (!done[i] && (k < 0 || wait[i] < wait[k])) k = i; }
    done[k] = true; items[k].draw(); for (const j of after[k]) wait[j]--; for (const j of soft[k]) hold[j]--; }
}
// a box with edges along the axes.  text: printed on its side faces, and turns with them.  see: { opacity, ink, drop } for a see-through box (ink = colour of the text, which is then only on the face that is seen best; drop = how far below the middle)
function box3D(v, min, max, fill, text, see) {
  const o = see ? see.opacity : 1, ink = see && see.ink || "#fff";
  if (v.t3) return v.t3.box(min, max, fill, text, see);
  if (v.q) return record(v, { min, max }, () => box3D(v, min, max, fill, text, see));
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
    const nrm = [0, 0, 0]; nrm[k] = s; const face = v.dir(nrm)[2]; if (face <= 0.001) continue;
    const [a, b] = [0, 1, 2].filter(q => q !== k), at = (x, y) => { const p = []; p[k] = s > 0 ? max[k] : min[k]; p[a] = x; p[b] = y; return v.p(p); };
    const d = polyD([at(min[a], min[b]), at(max[a], min[b]), at(max[a], max[b]), at(min[a], max[b])]) + " Z";
    el("path", { d, fill, "fill-opacity": o, stroke: "#333", "stroke-opacity": (1 + o) / 2, "stroke-width": 0.035, "stroke-linejoin": "round" }, v.g);
    el("path", { d, fill: "#000", "fill-opacity": 0.22 * (1 - face) * o }, v.g);
    if (!text || k === 1 || face < (see ? 0.6 : 0.2)) continue;
    const right = k === 2 ? [s, 0, 0] : [0, 0, -s], c = [0, 1, 2].map(q => q === k ? (s > 0 ? max[k] : min[k]) : (min[q] + max[q]) / 2 - (q === 1 && see && see.drop || 0));
    const [cx, cy] = v.p(c), [ex, ey] = v.p(right), [ux, uy] = v.p([0, 1, 0]), m = 1 / 40;
    el("text", { transform: `matrix(${ex * m} ${-ey * m} ${-ux * m} ${uy * m} ${cx} ${-cy})`, "font-size": 40, y: 14, "text-anchor": "middle", fill: ink, "font-family": "Cambria Math, Cambria, serif" }, v.g).textContent = text;
  }
}
