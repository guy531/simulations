/* 3D figures drawn with three.js (2026-12-28).  Load after deck3d.js, as ordinary scripts (modules are blocked when the file is opened by a double click):
     <script src="../../common/three.min.js"></script>
     <script src="../../common/three3d.js?v=5"></script>
   Use:  view3D(svg, yaw, pitch, scale, v => scene3(v, () => { ... }))  with the usual v.arrow, v.line, v.poly (open lines), wire3D, dot3D, box3D, battery3D, v.label.
   The graphics card decides for every pixel what is nearer, so the order of the drawing calls does not matter and nothing has to be sorted.
   The picture is a canvas right under the svg;  the svg takes the mouse and carries the labels (always on top).
   Without this file, or without WebGL, scene3 falls back to depthScene (svg). */
(function () {
"use strict";
const THREE = window.THREE; if (!THREE) return;
const MARGIN = 100, Y = new THREE.Vector3(0, 1, 0), vec = p => new THREE.Vector3(...p);
let ren = null;
try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.setPixelRatio(1); } catch (e) { console.warn("no WebGL: the 3D figures are drawn in svg", e); }

const colors = {}, mats = {}, geos = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 40), cone: new THREE.ConeGeometry(1, 1, 28), ball: new THREE.SphereGeometry(1, 28, 20), box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1) };
const css = c => { c = c || "var(--line)"; return colors[c] || (colors[c] = c.startsWith("var(") ? getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() : c); };
// kind: lit (shaded), flat, hull (only the inside is seen: the outline of a body)
function material(kind, color, opacity) { const k = [kind, color, opacity].join();
  if (mats[k]) return mats[k];
  const o = { color: css(color) }; if (opacity < 1) Object.assign(o, { transparent: true, opacity, depthWrite: false }); if (kind === "hull") o.side = THREE.BackSide;
  return mats[k] = kind === "lit" ? new THREE.MeshLambertMaterial(o) : new THREE.MeshBasicMaterial(o); }
function texture(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.lineCap = "round"; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const lines = (g, L) => { g.beginPath(); for (const [a, b, c, d] of L) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };
// small pictures that always face the viewer: the sign of a charge, a field line seen end-on
const signs = {
  "+": g => { g.strokeStyle = "#fff"; g.lineWidth = 15; lines(g, [[28, 64, 100, 64], [64, 28, 64, 100]]); },
  "-": g => { g.strokeStyle = "#fff"; g.lineWidth = 15; lines(g, [[28, 64, 100, 64]]); },
  into: (g, c) => { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); lines(g, [[25, 25, 103, 103], [25, 103, 103, 25]]); },
  out: (g, c) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.beginPath(); g.arc(64, 64, 15, 0, 7); g.fill(); } };
function spriteMat(name, color, opacity = 1) { const k = "sprite" + name + color + opacity; return mats[k] || (mats[k] = new THREE.SpriteMaterial({ map: texture(128, 128, g => signs[name](g, css(color))), transparent: true, opacity, depthWrite: false })); }
function letterMat(t, ink) { const k = "letter" + t + ink; return mats[k] || (mats[k] = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false,
  map: texture(256, 256, g => { g.fillStyle = css(ink); g.font = "200px 'Cambria Math', Cambria, serif"; g.textAlign = "center"; g.fillText(t, 128, 196); }) })); }

// the picture of one figure.  The bodies of the last frame are kept and used again
class Picture {
  constructor(v, svg) {
    this.v = v; const st = getComputedStyle(svg), px = n => parseFloat(st[n]), w = px("width"), h = px("height"), b = svg.viewBox.baseVal, U = Math.min(w / b.width, h / b.height);
    const W = this.W = Math.round(w + 2 * MARGIN), H = this.H = Math.round(h + 2 * MARGIN), cx = b.x + b.width / 2, cy = -(b.y + b.height / 2);
    const c = this.canvas = document.createElement("canvas"); c.className = "pic3d";
    c.style.cssText = `position:absolute; left:${px("left") - MARGIN}px; top:${px("top") - MARGIN}px; width:${W}px; height:${H}px; pointer-events:none;`;
    svg.before(c); this.ctx = c.getContext("2d");
    this.cam = new THREE.OrthographicCamera(cx - W / 2 / U, cx + W / 2 / U, cy + H / 2 / U, cy - H / 2 / U, 0.1, 200); this.cam.position.z = 100;
    this.scene = new THREE.Scene(); this.scene.add(new THREE.HemisphereLight("#fff", "#b9bfca", 2.3));
    const sun = new THREE.DirectionalLight("#fff", 1.5); sun.position.set(-3, 6, 8); this.scene.add(sun);
    this.root = new THREE.Group(); this.root.matrixAutoUpdate = false; this.scene.add(this.root); this.pool = {}; this.used = {};
  }
  get(key, make) { const p = this.pool[key] || (this.pool[key] = []), i = this.used[key] = (this.used[key] || 0) + 1;
    if (p.length < i) { p.push(make()); this.root.add(p[i - 1]); } p[i - 1].visible = true; return p[i - 1]; }
  fade() { const o = this.v.g.getAttribute("opacity"); return o === null ? 1 : Math.round(o * 16) / 16; }
  mesh(geo, kind, color, opacity = 1) { opacity *= this.fade(); return this.get([geo, kind, color, opacity].join(), () => new THREE.Mesh(geos[geo], material(kind, color, opacity))); }
  // a cylinder or a cone from a to b
  rod(geo, a, b, r, kind, color, opacity, extra = 0) { const A = vec(a), d = vec(b).sub(A), L = d.length(); if (L < 1e-6) return;
    const m = this.last = this.mesh(geo, kind, color, opacity); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.divideScalar(L)); m.scale.set(r + extra, L + 2 * extra, r + extra); }
  wire(a, b, r, o) { this.rod("cyl", a, b, r, "lit", o.fill, o.opacity); if (o.opacity === 1) this.rod("cyl", a, b, r, "hull", o.stroke, 1, 0.03);
    else { this.last.renderOrder = 1; const u = vec(b).sub(vec(a)).normalize(), e = u.clone().cross(this.eye), put = (c, d) => c.map((x, i) => x + d.getComponent(i)), ink = { stroke: o.stroke, "stroke-width": 0.04 };
      if (e.length() > 0.05) { e.setLength(r); for (const s of [1, -1]) { const d = e.clone().multiplyScalar(s); this.line(put(a, d), put(b, d), ink); } }
      const p = new THREE.Vector3(1, 0, 0); if (Math.abs(u.x) > 0.9) p.set(0, 1, 0); p.cross(u).setLength(r); const q = u.clone().cross(p);
      for (const c of [a, b]) { const far = c === (u.dot(this.eye) > 0 ? a : b); let last = null;      // of the far end only the near half is seen
        for (let k = 0; k <= 40; k++) { const w = k * Math.PI / 20, d = p.clone().multiplyScalar(Math.cos(w)).addScaledVector(q, Math.sin(w)), n = put(c, d); if (last && !(far && d.dot(this.eye) < -0.02 * r)) this.line(last, n, ink); last = n; } } } }
  line(a, b, o) { const r = Math.max(0.016, (o["stroke-width"] || 0.05) / 2), dash = o["stroke-dasharray"];
    if (!dash || dash === "none") return this.rod("cyl", a, b, r, "flat", o.stroke);
    const [on, off] = dash.split(/[ ,]+/).map(Number), L = vec(a).distanceTo(vec(b)), at = s => a.map((x, i) => x + (b[i] - x) * Math.min(1, s / L));
    for (let s = 0; s < L; s += on + off) this.rod("cyl", at(s), at(s + on), r, "flat", o.stroke); }
  sprite(name, color, pt, size, lift) { const f = this.fade(), s = this.get("sprite" + name + color + f, () => new THREE.Sprite(spriteMat(name, color, f)));
    s.position.copy(vec(pt)).addScaledVector(this.eye, lift || 0); s.scale.setScalar(size); }
  arrow(a, b, o) { const v = this.v, w = o.width || 0.06, head = o.head || 0.32, thin = w < 0.05, d = b.map((x, i) => x - a[i]), L = Math.hypot(...d); if (L < 1e-6) return;
    const r = v.dir(d.map(x => x / L));                                    // a field line seen end-on: the same rule as in view3D
    if (!o.plain && (thin || L > 5) && Math.hypot(r[0], r[1]) < HEAD_ON) return this.sprite(r[2] > 0 ? "out" : "into", o.color, a.map((x, i) => (x + b[i]) / 2), 2.2 * (thin ? 0.18 : 0.24));
    const at = s => a.map((x, i) => x + d[i] * s / L);
    if (L > head * 0.8) this.rod("cyl", a, at(L - head * 0.8), Math.max(0.016, w / 2), "flat", o.color); this.rod("cone", at(Math.max(0, L - head)), b, head * 0.42, "flat", o.color); }
  // a sign (into / out) printed on the flat end of a rod of radius r: it turns with the rod and is seen only from its side
  cap(name, color, pt, normal, r) { const n = vec(normal).normalize(), m = this.get("cap" + name + color, () => new THREE.Mesh(geos.plane, new THREE.MeshBasicMaterial({ map: spriteMat(name, color).map, transparent: true, depthWrite: false })));
    m.position.copy(vec(pt)).addScaledVector(n, 0.012); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); m.scale.setScalar(2.1 * r); }
  dot(pt, sign, r) { const m = this.mesh("ball", "lit", sign > 0 ? "var(--pos)" : "var(--neg)"); m.position.copy(vec(pt)); m.scale.setScalar(r); this.sprite(sign > 0 ? "+" : "-", "", pt, 1.75 * r, 1.03 * r); }
  box(min, max, fill, text, see) {
    const s = max.map((x, i) => x - min[i]), c = max.map((x, i) => (x + min[i]) / 2), m = this.mesh("box", "lit", fill, see ? see.opacity : 1); m.position.set(...c); m.scale.set(...s);
    for (let k = 0; k < 3; k++) for (const p of [min, max]) for (const q of [min, max]) {                        // the 12 edges
      const [i, j] = [0, 1, 2].filter(n => n !== k), a = min.slice(), b = max.slice(); a[i] = b[i] = p[i]; a[j] = b[j] = q[j]; this.rod("cyl", a, b, 0.02, "flat", "#333"); }
    if (text) for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {                                         // printed on the four sides
      const ink = see && see.ink || "#fff", o = this.get("letter" + text + ink, () => new THREE.Mesh(geos.plane, letterMat(text, ink)));
      o.position.set(c[0] + x * (s[0] / 2 + 0.012), c[1] - (see && see.drop || 0), c[2] + z * (s[2] / 2 + 0.012)); o.rotation.y = Math.atan2(x, z); o.scale.setScalar(1.25); } }
  // c: the middle;  to: unit vector towards the + end;  up, side: two directions across it (the signs are printed between them, and on the opposite side)
  battery(c, to, up, side) {
    const g = this.get("battery", makeBattery), T = vec(to), A = vec(up), B = vec(side), right = T.clone().cross(A).dot(B) > 0;
    g.position.copy(vec(c)); g.quaternion.setFromRotationMatrix(right ? new THREE.Matrix4().makeBasis(B, T, A) : new THREE.Matrix4().makeBasis(A, T, B)); }
  draw(f) {
    const v = this.v, k = v.scale, [a, b, c] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v.dir);
    this.root.matrix.set(k * a[0], k * b[0], k * c[0], 0, k * a[1], k * b[1], k * c[1], 0, k * a[2], k * b[2], k * c[2], 0, 0, 0, 0, 1); this.root.matrixWorldNeedsUpdate = true;
    this.eye = new THREE.Vector3(a[2], b[2], c[2]); this.used = {};
    v.t3 = this; try { f(); } finally { v.t3 = null; }
    for (const key in this.pool) this.pool[key].forEach((o, i) => { o.visible = i < (this.used[key] || 0); });
    // smooth edges: the canvas has exactly the pixels it covers on the screen (a bigger one would be shrunk roughly by the browser),
    // and the picture is drawn twice as big (on top of the 4 samples per pixel of the card) and averaged down here
    const s = Math.min(innerWidth / 1920, innerHeight / 1080) * (window.devicePixelRatio || 1), W = Math.max(1, Math.round(this.W * s)), H = Math.max(1, Math.round(this.H * s));
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    const m = Math.max(1, Math.min(2, 3 / s)), w = Math.round(W * m), h = Math.round(H * m); if (ren.domElement.width !== w || ren.domElement.height !== h) ren.setSize(w, h, false);
    ren.render(this.scene, this.cam); this.ctx.clearRect(0, 0, W, H); this.ctx.imageSmoothingQuality = "high"; this.ctx.drawImage(ren.domElement, 0, 0, W, H);     // one renderer serves all the figures of the deck
  }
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
const views = [];
if (ren) window.scene3D = (v, f) => { if (!v.pic) { v.pic = new Picture(v, v.svg); views.push(v); } v.pic.draw(f); };
addEventListener("resize", () => views.forEach(v => v.redraw()));
})();
