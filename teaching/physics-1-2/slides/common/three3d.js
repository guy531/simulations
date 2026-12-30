/* 3D figures drawn with three.js (2026-12-28).  Load after deck3d.js, as ordinary scripts (modules are blocked when the file is opened by a double click):
     <script src="../../common/three.min.js"></script>
     <script src="../../common/three3d.js?v=7"></script>
   Use:  view3D(svg, yaw, pitch, scale, v => scene3(v, () => { ... }))  with the usual v.arrow, v.line, v.poly (open lines), wire3D, dot3D, box3D, battery3D, v.label.
   The graphics card decides for every pixel what is nearer, so the order of the drawing calls does not matter and nothing has to be sorted.
   The picture is a canvas right under the svg;  the svg takes the mouse and carries the labels (always on top).
   Without this file, or without WebGL, scene3 falls back to depthScene (svg). */
(function () {
"use strict";
const THREE = window.THREE; if (!THREE) return;
const Y = new THREE.Vector3(0, 1, 0), vec = p => new THREE.Vector3(...p);
// a canvas of the graphics card
function screen() { try { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); r.setPixelRatio(1); r.domElement.className = "pic3d"; return { r, owner: null, used: 0 }; }
  catch (e) { console.warn("no WebGL: the 3D figures are drawn in svg", e); return null; } }
const SMOOTH = 2, screens = [screen()].filter(x => x); let clock = 0;

const colors = {}, mats = {}, geos = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 40), cone: new THREE.ConeGeometry(1, 1, 28), ball: new THREE.SphereGeometry(1, 28, 20), box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1) };
const css = c => { c = c || "var(--line)"; return colors[c] || (colors[c] = c.startsWith("var(") ? getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() : c); };
// kind: lit (shaded), flat, hull (only the inside is seen: the outline of a body)
function material(kind, color, opacity) { const k = [kind, color, opacity].join();
  if (mats[k]) return mats[k];
  const o = { color: css(color) }; if (opacity < 1) Object.assign(o, { transparent: true, opacity, depthWrite: false }); if (kind === "hull") o.side = THREE.BackSide;
  if (kind === "shiny") return mats[k] = new THREE.MeshPhongMaterial(Object.assign(o, { specular: "#4a4a4a", shininess: 30 }));
  return mats[k] = kind === "lit" ? new THREE.MeshLambertMaterial(o) : new THREE.MeshBasicMaterial(o); }
function twoSided(kind, color, opacity) { const k = ["two", kind, color, opacity].join(); if (!mats[k]) { mats[k] = material(kind, color, opacity).clone(); mats[k].side = THREE.DoubleSide; } return mats[k]; }
function texture(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.lineCap = "round"; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const lines = (g, L) => { g.beginPath(); for (const [a, b, c, d] of L) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };
// small pictures that always face the viewer: the sign of a charge, a field line seen end-on
const signs = {
  "+": g => { g.strokeStyle = "#fff"; g.lineWidth = 15; lines(g, [[28, 64, 100, 64], [64, 28, 64, 100]]); },
  "-": g => { g.strokeStyle = "#fff"; g.lineWidth = 15; lines(g, [[28, 64, 100, 64]]); },
  into: (g, c) => { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); lines(g, [[25, 25, 103, 103], [25, 103, 103, 25]]); },
  ring: (g, c) => { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); },
  out: (g, c) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.beginPath(); g.arc(64, 64, 15, 0, 7); g.fill(); } };
function spriteMat(name, color, opacity = 1) { const k = "sprite" + name + color + opacity; return mats[k] || (mats[k] = new THREE.SpriteMaterial({ map: texture(128, 128, g => signs[name](g, css(color))), transparent: true, opacity, depthWrite: false })); }
function letterMat(t, ink) { const k = "letter" + t + ink; return mats[k] || (mats[k] = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false,
  map: texture(256, 256, g => { g.fillStyle = css(ink); g.font = "200px 'Cambria Math', Cambria, serif"; g.textAlign = "center"; g.fillText(t, 128, 196); }) })); }

let SHADOW = null;                                 // the picture of a soft round shadow
const plus = (a, n, k) => [a[0] + k * n[0], a[1] + k * n[1], a[2] + k * n[2]];
const INK = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), FAINT = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false }), tints = {};
// a see-through line is drawn in the pale colour it has on a white page
function pale(color, o) { const k = color + "|" + o; if (!tints[k]) { const h = new THREE.Color(css(color)).getHex(), m = [16, 8, 0].map(b => Math.round(255 + ((h >> b & 255) - 255) * o)), c = new THREE.Color().setHex(m[0] << 16 | m[1] << 8 | m[2]); tints[k] = [c.r, c.g, c.b]; } return tints[k]; }

// many triangles in one mesh, so the card gets them in one go
class Batch {
  constructor(root, mat, order) { this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; root.add(this.mesh); this.n = 0; this.room(3000); }
  room(n) { const p = this.P, c = this.C, g = this.mesh.geometry; this.P = new Float32Array(3 * n); this.C = new Float32Array(4 * n); if (p) { this.P.set(p); this.C.set(c); } g.dispose();
    for (const [k, a, m] of [["position", this.P, 3], ["color", this.C, 4]]) { const b = new THREE.BufferAttribute(a, m); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } }
  add(p, e, l, col) { const i = 3 * this.n; this.P[i] = p[0] + l * e.x; this.P[i + 1] = p[1] + l * e.y; this.P[i + 2] = p[2] + l * e.z; this.C.set(col, 4 * this.n++); }
  send() { const g = this.mesh.geometry; g.setDrawRange(0, this.n); this.mesh.visible = this.n > 0;
    for (const k of ["position", "color"]) { const q = g.attributes[k]; q.clearUpdateRanges(); q.addUpdateRange(0, q.itemSize * this.n); q.needsUpdate = true; } }
}
// the picture of one figure.  The bodies of the last frame are kept and used again
class Picture {
  constructor(v, svg) {
    this.v = v; const st = getComputedStyle(svg), px = n => parseFloat(st[n]) || 0, bd = px("borderLeftWidth"), MARGIN = svg.classList.contains("pfig") ? 0 : +svg.dataset.margin || 100,      // data-margin on the svg: how far the picture may go outside its box, in pixels
       w = px("width") - 2 * bd, h = px("height") - 2 * bd, b = svg.viewBox.baseVal, U = Math.min(w / b.width, h / b.height);
    const W = this.W = Math.round(w + 2 * MARGIN), H = this.H = Math.round(h + 2 * MARGIN), cx = b.x + b.width / 2, cy = -(b.y + b.height / 2);
    const c = this.canvas = document.createElement("canvas"); c.className = "pic3d";
    c.style.cssText = `position:absolute; left:${px("left") + bd - MARGIN}px; top:${px("top") + bd - MARGIN}px; width:${W}px; height:${H}px; pointer-events:none;`;
    svg.before(c); this.labels = []; this.over = el("g", {}, svg); this.ctx = c.getContext("2d");
    this.cam = new THREE.OrthographicCamera(cx - W / 2 / U, cx + W / 2 / U, cy + H / 2 / U, cy - H / 2 / U, 0.1, 200); this.cam.position.z = 100;
    this.scene = new THREE.Scene(); this.scene.add(new THREE.HemisphereLight("#fff", "#b9bfca", 2.3));
    const sun = new THREE.DirectionalLight("#fff", 1.5); sun.position.set(-3, 6, 8); this.scene.add(sun);
    this.root = new THREE.Group(); this.root.matrixAutoUpdate = false; this.scene.add(this.root); this.pool = {}; this.used = {};
    this.ink = new Batch(this.root, INK, 0); this.faint = new Batch(this.root, FAINT, 2);      // everything flat (arrows, lines, curves);  the fading things apart, over the rest
  }
  // start a new flat thing of this colour.  As in svg, what is drawn later lies on top of what is drawn earlier, when both are at the same depth
  // solid: a faint body is drawn in its pale colour, not see-through
  pen(color, opacity = 1, solid) { if (solid && this.fade() < 1) { this.to = this.ink; this.col = [...pale(color, opacity * this.fade()), 1]; this.lift = 0.0003 * ++this.count; return; } this.to = this.fade() < 1 ? this.faint : this.ink; this.col = [...pale(color, opacity), this.fade()]; this.lift = 0.0003 * ++this.count; }
  tri(a, b, c, k) { const t = this.to; if (3 * (t.n + 3) > t.P.length) t.room(t.P.length / 3 * 2); t.add(a, this.eye, this.lift, k ? k[0] : this.col); t.add(b, this.eye, this.lift, k ? k[1] : this.col); t.add(c, this.eye, this.lift, k ? k[2] : this.col); }
  // half the width of a band from a to b that faces the viewer, across it
  across(a, b, r) { const e = this.eye, x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], n = [e.y * z - e.z * y, e.z * x - e.x * z, e.x * y - e.y * x], L = Math.hypot(...n); return L < 1e-7 ? null : n.map(q => q * r / L); }
  // a line of constant width through the points, like the stroke of an svg path
  band(pts, r) { let last = null;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = this.across(a, b, r); if (!n) continue;
      const p = plus(a, n, 1), q = plus(a, n, -1), s = plus(b, n, 1), t = plus(b, n, -1); this.tri(p, q, s); this.tri(q, t, s);
      if (last) { this.tri(a, plus(a, last, 1), p); this.tri(a, plus(a, last, -1), q); } last = n; } }
  get(key, make) { const p = this.pool[key] || (this.pool[key] = []), i = this.used[key] = (this.used[key] || 0) + 1;
    if (p.length < i) { p.push(make()); this.root.add(p[i - 1]); } p[i - 1].visible = true; return p[i - 1]; }
  fade() { if (this.solid) return 1; const o = this.v.g.getAttribute("opacity"); return o === null ? 1 : Math.round(o * 16) / 16; }
  mesh(geo, kind, color, opacity = 1) { opacity *= this.fade(); return this.get([geo, kind, color, opacity].join(), () => new THREE.Mesh(geos[geo], material(kind, color, opacity))); }
  // a cylinder or a cone from a to b
  rod(geo, a, b, r, kind, color, opacity, extra = 0) { const A = vec(a), d = vec(b).sub(A), L = d.length(); if (L < 1e-6) return;
    const m = this.last = this.mesh(geo, kind, color, opacity); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.divideScalar(L)); m.scale.set(r + extra, L + 2 * extra, r + extra); }
  wire(a, b, r, o) { this.rod("cyl", a, b, r, "lit", o.fill, o.opacity); if (o.opacity === 1) this.rod("cyl", a, b, r, "hull", o.stroke, 1, 0.03);
    else { this.last.renderOrder = 1; const u = vec(b).sub(vec(a)).normalize(), e = u.clone().cross(this.eye), put = (c, d) => c.map((x, i) => x + d.getComponent(i)), ink = { stroke: o.stroke, "stroke-width": 0.04 }, back = { stroke: o.stroke, "stroke-width": 0.04, opacity: 0.6 };
      if (e.length() > 0.05) { e.setLength(r); for (const s of [1, -1]) { const d = e.clone().multiplyScalar(s); this.line(put(a, d), put(b, d), ink); } }
      const p = new THREE.Vector3(1, 0, 0); if (Math.abs(u.x) > 0.9) p.set(0, 1, 0); p.cross(u).setLength(r); const q = u.clone().cross(p);
      for (const c of [a, b]) { const far = c === (u.dot(this.eye) > 0 ? a : b); let last = null;      // the far end is seen whole through the wall, its back half paler (Guy, 2026-12-30)
        for (let k = 0; k <= 40; k++) { const w = k * Math.PI / 20, d = p.clone().multiplyScalar(Math.cos(w)).addScaledVector(q, Math.sin(w)), n = put(c, d); if (last) this.line(last, n, far && d.dot(this.eye) < -0.02 * r ? back : ink); last = n; } } } }
  line(a, b, o) { this.poly([a, b], o); }
  // a mesh whose shape changes from frame to frame.  P: points, F: triangles;  placed at its middle, so that see-through things are painted from far to near
  shape(P, F, kind, color, opacity, both) { opacity *= this.fade();
    const m = this.get(["shape", kind, color, opacity, both].join(), () => { const q = both ? twoSided(kind, color, opacity) : material(kind, color, opacity); const o = new THREE.Mesh(new THREE.BufferGeometry(), q); o.frustumCulled = false; return o; });
    const c = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length), a = new Float32Array(F.length * 3); F.forEach((k, i) => { for (let j = 0; j < 3; j++) a[3 * i + j] = P[k][j] - c[j]; });
    m.geometry.dispose(); m.geometry = new THREE.BufferGeometry(); m.geometry.setAttribute("position", new THREE.BufferAttribute(a, 3)); if (kind === "lit") m.geometry.computeVertexNormals(); m.position.set(...c); return m; }
  // a filled flat polygon (convex)
  fill(pts, color, opacity = 1, kind = "flat") { const F = []; for (let i = 1; i + 1 < pts.length; i++) F.push(0, i, i + 1); return this.shape(pts, F, kind, color, opacity, true); }
  // a curve and / or a filled polygon, with the attributes of an svg path
  poly(pts, o) {
    if (o.fill && o.fill !== "none") this.fill(pts, o.fill, o["fill-opacity"]);
    if (!o.stroke || o.stroke === "none") return;
    const r = (o["stroke-width"] || 0.05) / 2, dash = o["stroke-dasharray"], m = Math.ceil(pts.length / 600); if (m > 1) pts = pts.filter((p, i) => i % m === 0 || i === pts.length - 1);
    this.pen(o.stroke, o.opacity); if (!dash || dash === "none") return this.band(pts, r);
    const [on, off] = dash.split(/[ ,]+/).map(Number); let s = 0, cur = [pts[0]];                  // dashes measured along the whole curve
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(...a.map((x, k) => b[k] - x)); let u = 0;
      while (L - u > 1e-9) { const c = s % (on + off), ink = c < on - 1e-9, step = Math.min(L - u, Math.max(1e-6, (ink ? on : on + off) - c)), q = a.map((x, k) => x + (b[k] - x) * (u + step) / L);
        if (ink) cur.push(q); u += step; s += step;
        if (ink && step >= on - c - 1e-9) { this.band(cur, r); cur = []; } if (!ink) cur = [q]; } }
    if (cur.length > 1) this.band(cur, r); }
  // a plain ball;  stroke: with an outline
  ball(pt, r, fill, stroke, sw = 0.05) { const put = (m, R) => { m.position.copy(vec(pt)); m.scale.setScalar(R); }; put(this.mesh("ball", "flat", fill), r); if (stroke) put(this.mesh("ball", "hull", stroke), r + sw); }
  sprite(name, color, pt, size, lift) { const f = this.fade(), s = this.get("sprite" + name + color + f, () => new THREE.Sprite(spriteMat(name, color, f)));
    s.position.copy(vec(pt)).addScaledVector(this.eye, lift || 0); s.scale.setScalar(size); }
  // the arrow of the flat drawings (Deck.arrow): one colour, a line with a round tail, a flat head that always faces the viewer and keeps its shape however the arrow is turned
  arrow(a, b, o) { const v = this.v, k = v.scale, w = o.width || 0.06 / k, h = o.head || 0.32 / k, cone = o.cone !== false, thin = o.thin !== undefined ? o.thin : w * k < 0.0499, d = b.map((x, i) => x - a[i]), L = Math.hypot(...d); if (L < 1e-6) return;
    const r = v.dir(d.map(x => x / L));                                    // a field line seen end-on: the same rule as in view3D
    if (!o.plain && (thin || L > 5) && Math.hypot(r[0], r[1]) < HEAD_ON) return this.sprite(r[2] > 0 ? "out" : "into", o.color || "#9aa0a8", a.map((x, i) => (x + b[i]) / 2), 2.286 * (thin ? 0.18 : 0.24) / k);
    const n = this.across(a, b, 1); if (!n) { if (cone) { this.pen(o.color, o.opacity, o.solid); this.cone(b, d.map(x => x / L), h, 1, o.slim); } return; } const e = [this.eye.x, this.eye.y, this.eye.z], q = d[0] * e[0] + d[1] * e[1] + d[2] * e[2], u = d.map((x, i) => x - q * e[i]), S = Math.hypot(...u);     // S: its length on the screen
    const at = s => { const c = Math.min(1, s / S); return b.map((x, i) => x - c * d[i] - (s - c * S) * u[i] / S); };     // the point that is seen s before the tip
    this.pen(o.color, o.opacity, o.solid); const real = cone, P = real ? b.map((x, i) => x - d[i] / L * 0.98 * h) : at((this.fade() < 1 ? 1 : 0.85) * h), N = n.map(x => x * w / 2);
    if (real ? L > h : S > 0.85 * h) { this.band([a, P], w / 2); let last = N;
      for (let i = 1; i <= 8; i++) { const f = i * Math.PI / 8, m = N.map((x, j) => x * Math.cos(f) - u[j] / S * w / 2 * Math.sin(f)); this.tri(a, plus(a, last, 1), plus(a, m, 1)); last = m; } }
    if (cone) return this.cone(b, d.map(x => x / L), h, Math.abs(q) / L, o.slim);
    const Q = at(h); this.tri(b, plus(Q, n, 0.42 * h), plus(Q, n, -0.42 * h)); }
  // a real cone with the sizes of the flat head: seen from the side its outline IS the flat head.  t: 0 from the side (no shading at all) ... 1 along the line of sight
  cone(tip, u, h, t, slim) { const R = slim ? 0.3 : 0.42; const v = this.v, X = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v.dir), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const light = [0, 1, 2].map(i => -0.55 * X[i][0] + 0.6 * X[i][1] + 0.58 * X[i][2]), k = Math.min(1, t / 0.45), K = k * k * (3 - 2 * k), c = this.col, dark = c[0] + c[1] + c[2] < 0.3;
    const tone = l => { const f = dark ? 0.1 * Math.max(0, l) ** 1.5 : l > 0 ? 0.1 * l : 0, m = dark || l > 0 ? 1 : 1 + 0.6 * l; return [0, 1, 2].map(i => c[i] + K * ((c[i] + (1 - c[i]) * f) * m - c[i])).concat(c[3]); };
    const e = Math.abs(u[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], g = dot(e, u), pl = Math.hypot(...e.map((x, i) => x - g * u[i])), p = e.map((x, i) => (x - g * u[i]) / pl), q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]];
    const n = h * v.scale > 0.37 ? 36 : 20, r = R * h, Q = plus(tip, u, -h), nl = Math.hypot(1, R), ring = [];
    for (let i = 0; i <= n; i++) { const w = 2 * Math.PI * i / n, a = p.map((x, j) => x * Math.cos(w) + q[j] * Math.sin(w)); const N = a.map((x, j) => (x + R * u[j]) / nl); ring.push([plus(Q, a, r), tone(dot(N, light)), N]); }
    const back = [0, 1, 2].map(i => c[i] + K * ((dark ? 0.1 : (slim ? 0.78 : 0.5) * c[i]) - c[i])).concat(c[3]), B = [back, back, back];      // the flat back of the head: another tone, so one sees that it points away
    const E = [this.eye.x, this.eye.y, this.eye.z], away = dot(u, E) < 0;      // only the sides that are seen: half the work, and a faint cone is not painted twice
    for (let i = 0; i < n; i++) { const [A, a, M] = ring[i], [C, b, N] = ring[i + 1]; if (dot(M, E) + dot(N, E) > 0) this.tri(tip, A, C, [a.map((x, j) => (x + b[j]) / 2), a, b]); if (away) this.tri(Q, A, C, B); } }
  // a sign (into / out) printed on the flat end of a rod of radius r: it turns with the rod and is seen only from its side
  cap(name, color, pt, normal, r) { const n = vec(normal).normalize(), m = this.get("cap" + name + color, () => new THREE.Mesh(geos.plane, new THREE.MeshBasicMaterial({ map: spriteMat(name, color).map, transparent: true, depthWrite: false })));
    m.position.copy(vec(pt)).addScaledVector(n, 0.012); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); m.scale.setScalar(2.1 * r); }
  // a charge: a shaded ball;  its sign always faces the viewer
  dot(pt, sign, r) { r /= this.v.scale; const f = this.fade(), c = sign > 0 ? "var(--pos)" : "var(--neg)"; this.solid = true;      // a faint charge: pale, and its sign stays white
    const m = this.mesh("ball", "shiny", f < 1 ? "#" + new THREE.Color(...pale(c, f)).getHexString() : c); m.position.copy(vec(pt)); m.scale.setScalar(r); this.sprite(sign > 0 ? "+" : "-", "", pt, 1.95 * r, 1.03 * r); this.solid = false; }
  // a floor at height y, from (x0, z0) to (x1, z1).  Use it with view.level = true, so that it is never seen from below
  floor(y, x0, x1, z0, z1, color = "#eef0f4", edge = "#d3d8df") { const m = this.mesh("plane", "flat", color); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.rotation.x = -Math.PI / 2; m.scale.set(x1 - x0, z1 - z0, 1);
    this.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]], { stroke: edge, "stroke-width": 0.04 }); }
  // the soft shadow of a ball of radius r (as given to dot3D) on a floor at height y, straight under the point pt;  the higher the ball, the wider and fainter
  shadow(pt, r, y) { const h = Math.max(0, pt[1] - y), R = r / this.v.scale * (1.5 + 0.08 * h), o = Math.round(20 * Math.max(0.45, 1 - 0.09 * h)) / 20;
    const m = this.get("shadow" + o, () => new THREE.Mesh(geos.plane, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: o, map: SHADOW || (SHADOW = texture(128, 128, g => {
      const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(40,46,58,.75)"); q.addColorStop(0.45, "rgba(40,46,58,.55)"); q.addColorStop(1, "rgba(40,46,58,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })) })));
    m.position.set(pt[0], y + 0.015, pt[2]); m.rotation.x = -Math.PI / 2; m.scale.setScalar(2 * R); }
  // the soft shadow of a rod of radius r from a to b, straight under it on a floor at height y;  the higher the rod, the wider and fainter
  shade(a, b, r, y, dark = 0.34) { const d = [b[0] - a[0], b[2] - a[2]], L = Math.hypot(...d); if (L < 1e-6) return;
    const u = d.map(x => x / L), g = p => { const h = Math.max(0, p[1] - y), R = r + 0.1 + 0.07 * h, o = dark * Math.min(1, 1.4 * r / R + 0.25) * this.fade(); return { R, on: [0.16, 0.18, 0.23, o], off: [0.16, 0.18, 0.23, 0] }; }, A = g(a), B = g(b);
    const at = (p, q, s, w) => [p[0] + u[0] * s * q.R - u[1] * w * q.R, y + 0.015, p[2] + u[1] * s * q.R + u[0] * w * q.R];
    this.to = this.faint; this.lift = 0.0003 * ++this.count;
    const mid = [at(a, A, 0, 0), at(b, B, 0, 0)];
    for (const w of [-1, 1]) { const p = at(a, A, 0, w), q = at(b, B, 0, w); this.tri(mid[0], mid[1], p, [A.on, B.on, A.off]); this.tri(mid[1], q, p, [B.on, B.off, A.off]); }
    for (const [p, q, m, s] of [[a, A, mid[0], -1], [b, B, mid[1], 1]]) for (let i = 0; i < 8; i++) { const f = i * Math.PI / 8, k = (i + 1) * Math.PI / 8; this.tri(m, at(p, q, s * Math.sin(f), Math.cos(f)), at(p, q, s * Math.sin(k), Math.cos(k)), [q.on, q.off, q.off]); } }
  // see.turn: the box is turned by this angle (radians) about the vertical axis through the origin
  box(min, max, fill, text, see) { const W = see && see.turn || 0, cw = Math.cos(W), sw = Math.sin(W), R = p => W ? [cw * p[0] + sw * p[2], p[1], cw * p[2] - sw * p[0]] : p;
    const s = max.map((x, i) => x - min[i]), c = max.map((x, i) => (x + min[i]) / 2), m = this.mesh("box", "lit", fill, see ? see.opacity : 1); m.position.set(...R(c)); m.rotation.y = W; m.scale.set(...s);
    for (let k = 0; k < 3; k++) for (const p of [min, max]) for (const q of [min, max]) {                        // the 12 edges
      const [i, j] = [0, 1, 2].filter(n => n !== k), a = min.slice(), b = max.slice(); a[i] = b[i] = p[i]; a[j] = b[j] = q[j]; this.rod("cyl", R(a), R(b), 0.02, "flat", "#333"); }
    if (text) for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {                                         // printed on the four sides
      const ink = see && see.ink || "#fff", o = this.get("letter" + text + ink, () => new THREE.Mesh(geos.plane, letterMat(text, ink)));
      o.position.set(...R([c[0] + x * (s[0] / 2 + 0.012), c[1] - (see && see.drop || 0), c[2] + z * (s[2] / 2 + 0.012)])); o.rotation.y = Math.atan2(x, z) + W; o.scale.setScalar(1.25); } }
  // c: the middle;  to: unit vector towards the + end;  up, side: two directions across it (the signs are printed between them, and on the opposite side)
  battery(c, to, up, side, k = 1) {      // k: its size
    const g = this.get("battery", makeBattery), T = vec(to), A = vec(up), B = vec(side), right = T.clone().cross(A).dot(B) > 0;
    g.position.copy(vec(c)); g.scale.setScalar(k); g.quaternion.setFromRotationMatrix(right ? new THREE.Matrix4().makeBasis(B, T, A) : new THREE.Matrix4().makeBasis(A, T, B)); }
  // the letters stay from frame to frame and are only moved: building them again is slow
  text(x, y, m, size, color) { const k = [m, size, color].join("|"), i = this.nt++; let t = this.labels[i];
    if (!t || t.k !== k) { const g = mathLabel(this.over, x, y, m, size, color); if (t) t.g.replaceWith(g); this.labels[i] = t = { k, g, s: size / 40 }; }
    t.g.setAttribute("transform", `translate(${x} ${-y}) scale(${t.s})`); t.g.style.display = ""; return t.g; }
  // the arrow with feathers of the notation slide, no shading, like the drawing (Guy, 2026-12-29), along +x, 6.4 long times s, its middle at p.  o: width of the outline (in units of the arrow)
  dart(p, s, o) { const g = this.get("dart" + o, () => { const k = new THREE.Group(); for (const m of dartParts3D(o)) k.add(new THREE.Mesh(...m)); return k; }); g.position.set(...p); g.scale.setScalar(s); }
  draw(f) {
    const v = this.v, k = v.scale, [a, b, c] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v.dir);
    this.root.matrix.set(k * a[0], k * b[0], k * c[0], 0, k * a[1], k * b[1], k * c[1], 0, k * a[2], k * b[2], k * c[2], 0, 0, 0, 0, 1); this.root.matrixWorldNeedsUpdate = true;
    this.eye = new THREE.Vector3(a[2], b[2], c[2]); this.used = {}; this.ink.n = this.faint.n = this.count = this.nt = 0;
    v.t3 = this; try { f(); } finally { v.t3 = null; }
    for (const key in this.pool) this.pool[key].forEach((o, i) => { o.visible = i < (this.used[key] || 0); });
    for (let i = this.nt; i < this.labels.length; i++) this.labels[i].g.style.display = "none";
    this.ink.send(); this.faint.send();
    this.show();
  }
  /* The canvas of the graphics card lies itself on the page, in the place of the figure (copying it to another canvas in every frame is very slow, above all in Firefox).
     There are two of them, for two figures that turn together.  When another figure needs one, the picture it showed is left behind as a still copy. */
  show() {
    let q = screens.find(x => x.owner === this) || screens.find(x => !x.owner);
    if (!q) { if (screens.length < 2) { const n = screen(); if (n) screens.push(q = n); } q = q || screens.reduce((a, b) => b.used < a.used ? b : a); }
    q.used = ++clock;
    if (q.owner !== this) { if (q.owner) q.owner.leave(q.r); q.owner = this; const c = q.r.domElement; c.style.cssText = this.canvas.style.cssText; c.style.display = ""; this.canvas.style.display = "none"; this.canvas.before(c); }
    this.paint(q.r); }
  // twice the pixels of the screen, averaged by the browser (exactly 2 to 1): smooth slanted lines
  paint(r) { const s = SMOOTH * Math.min(innerWidth / 1920, innerHeight / 1080) * (window.devicePixelRatio || 1), W = Math.max(1, Math.round(this.W * s)), H = Math.max(1, Math.round(this.H * s)), c = r.domElement;
    if (c.width !== W || c.height !== H) r.setSize(W, H, false); r.render(this.scene, this.cam); }
  leave(r) { this.paint(r); const c = r.domElement, k = this.canvas; k.width = c.width; k.height = c.height; this.ctx.drawImage(c, 0, 0); k.style.display = ""; }
}
const dartGeo = {};
function dartParts3D(o) {
  if (dartGeo[o]) return dartGeo[o];
  const merge = list => { const P = [], N = [], C = []; for (const [g, color, edge] of list) { const q = g.index ? g.toNonIndexed() : g, c = new THREE.Color(color), e = new THREE.Color(edge || color), n = edge ? g.groups[0].count : Infinity; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) { const k = i < n ? c : e; C.push(k.r, k.g, k.b); } }
    const g = new THREE.BufferGeometry(); [["position", P], ["normal", N], ["color", C]].forEach(([k, a]) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), 3))); return g; };
  const rod = (a, b, r0, r1) => new THREE.CylinderGeometry(r1, r0, b - a, 48).rotateZ(-Math.PI / 2).translate((a + b) / 2, 0, 0);      // r1: at the +x end
  // a feather: a thin plate in the plane of the shaft, turned about it by w;  d: how much bigger (its outline)
  const feather = (w, d) => { const c = [[-3.2 - 1.2 * d, 0], [-3.32 - 1.2 * d, 0.62 + d], [-2.45 + 0.6 * d, 0.62 + d], [-1.9 + 1.8 * d, 0]], t = 0.045 + 2 * d;
    return new THREE.ExtrudeGeometry(new THREE.Shape(c.map(q => new THREE.Vector2(...q))), { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2).rotateX(w); };
  const W = [1, 3, 5, 7].map(k => k * Math.PI / 4), tip = 3.2, base = 2, R = 0.6, sl = o * Math.hypot(1.2, R) / R, INKD = "#2b2b2b";
  // the thin edge of a feather is ink: seen from the tail each feather is one full line of the X, not two
  const body = [[rod(-3.2, base, 0.085, 0.085), INKD], [rod(base, tip, R, 0.0), "#e4e7ec"], [new THREE.TorusGeometry(R, o * 0.8, 10, 64).rotateY(Math.PI / 2).translate(base, 0, 0), INKD], [new THREE.SphereGeometry(0.12, 24, 16).translate(tip - 0.1, 0, 0), INKD]].concat(W.map(w => [feather(w, 0), "#cfd5dc", INKD]));
  const line = [[rod(-3.2 - o, base, 0.085 + o, 0.085 + o), INKD], [rod(base - o, tip + sl * 0.6, R + 1.6 * o, 0), INKD]].concat(W.map(w => [feather(w, o), INKD]));
  return dartGeo[o] = [[merge(body), new THREE.MeshBasicMaterial({ vertexColors: true })], [merge(line), new THREE.MeshBasicMaterial({ color: INKD, side: THREE.BackSide })]];
}
function makeBattery() {
  const g = new THREE.Group(), r = 0.46, a = -1.03, b = 1.05, add = (R, y0, y1, m) => { const o = new THREE.Mesh(geos.cyl, m); o.scale.set(R, y1 - y0, R); o.position.y = (y0 + y1) / 2; g.add(o); };
  const skin = texture(1024, 737, c => { const w = 1024, h = 737, y = v => (b - v) / (b - a) * h, d = 46;
    c.fillStyle = "#2f343c"; c.fillRect(0, 0, w, h); c.fillStyle = "#cf8a3c"; c.fillRect(0, 0, w, y(0.5)); c.fillStyle = "#1d2126"; c.fillRect(0, y(0.5) - 3, w, 6);
    c.strokeStyle = "#fff"; c.lineWidth = 27;
    for (const x of [w / 8, w * 5 / 8]) lines(c, [[x - d, y(0.77), x + d, y(0.77)], [x, y(0.77) - d, x, y(0.77) + d], [x - d, y(-0.72), x + d, y(-0.72)]]); });
  add(r, a, b, [new THREE.MeshLambertMaterial({ map: skin }), material("lit", "#cf8a3c", 1), material("lit", "#2f343c", 1)]); add(r + 0.03, a - 0.03, b + 0.03, material("hull", "#1d2126", 1));
  for (const [R, p, q] of [[0.38, -1.1, a], [0.17, b, 1.22]]) { add(R, p, q, material("lit", "#d5d9df", 1)); add(R + 0.03, p - 0.03, q + 0.03, material("hull", "#7b828c", 1)); }
  return g;
}
// widths, heads and dashes are given in units of the figure, as in svg, whatever the scale of the 3D view
function hook(v) { const { arrow, line, poly, label } = v, S = o => { const k = v.scale, d = o["stroke-dasharray"]; return Object.assign({}, o, { "stroke-width": (o["stroke-width"] || 0.05) / k, "stroke-dasharray": d && d !== "none" ? d.split(/[ ,]+/).map(x => x / k).join(" ") : d }); };
  // every arrow ends in a cone.  A vector (v, F, B and their components) looks like the arrows on the hand: in their proportions.  BOLD: how much thicker than the flat arrow
  const BOLD = 1.5, HEAD = 3.8;
  v.arrow = (a, b, o = {}) => { if (!v.t3) return arrow(a, b, o);
    let w = o.width || 0.06, h = o.head || 0.32; const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), field = !o.plain && (w < 0.05 || L > 5), thin = w < 0.05, dim = o.plain && w <= 0.055;
    if (field) { if (thin) w *= BOLD; h = Math.min(1.5 * h, 0.45 * L * v.scale); }                                   // a field line: a longer, slimmer cone with a lighter back (SLIM), so that its tip is seen also when it points away
    else if (dim) { w *= 1.3; h = Math.min(1.35 * h, 0.7 * L * v.scale); }                                           // a dimension arrow (R, d): the same cone, but slimmer than a vector
    else if (!o.plain) { w *= BOLD; h = Math.min(HEAD * w, 0.6 * L * v.scale); }
    return v.t3.arrow(a, b, Object.assign({}, o, { width: w / v.scale, head: h / v.scale, thin, slim: field, solid: !field })); };
  v.line = (a, b, o) => v.t3 ? v.t3.line(a, b, S(o)) : line(a, b, o); v.poly = (p, o) => v.t3 ? v.t3.poly(p, S(o)) : poly(p, o);
  v.label = (p, m, size, color) => v.t3 ? v.t3.text(...v.p(p), m, size, color) : label(p, m, size, color); }
const views = [];
if (screens.length) window.scene3D = (v, f) => { if (!v.pic) { v.pic = new Picture(v, v.svg); views.push(v); hook(v); } v.pic.draw(f); };
addEventListener("resize", () => views.forEach(v => v.redraw()));
})();
