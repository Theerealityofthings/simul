// Pure logic: no page, no camera. Used by app.js and by the checks.
'use strict';
const Core = {};

// ---------- smoothing: the One Euro filter (steady when still, quick when moving)
Core.OneEuro = class {
  constructor(minCut = 1.2, beta = 0.02, dCut = 1) { Object.assign(this, { minCut, beta, dCut }); this.reset(); }
  reset() { this.x = null; this.dx = 0; this.t = 0; }
  static a(cut, dt) { const r = 2 * Math.PI * cut * dt; return r / (r + 1); }
  step(v, t) {
    if (this.x === null) { this.x = v; this.t = t; return v; }
    const dt = Math.max(1e-3, (t - this.t) / 1000); this.t = t;
    const d = (v - this.x) / dt, ad = Core.OneEuro.a(this.dCut, dt); this.dx += ad * (d - this.dx);
    this.x += Core.OneEuro.a(this.minCut + this.beta * Math.abs(this.dx), dt) * (v - this.x); return this.x;
  }
};

// ---------- hand: 21 points {x,y} in 0..1 of the picture; asp = width / height
Core.hand = function (p, asp) {
  const d = (a, b) => Math.hypot((p[a].x - p[b].x) * asp, p[a].y - p[b].y);
  const size = Math.max(1e-4, d(0, 9), 1.1 * d(5, 17));        // palm length, or width when the palm points at the camera
  const ext = [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([t, k]) => d(0, t) > 1.12 * d(0, k)).length;
  const reach = d(0, 8) / Math.max(1e-4, d(0, 5));               // fingertip forward (pinch) or folded into the palm (fist)
  return { pinch: d(4, 8) / size, reach, ext, size, x: (p[0].x + p[5].x + p[17].x) / 3, y: (p[0].y + p[5].y + p[17].y) / 3,
           px: (p[4].x + p[8].x) / 2, py: (p[4].y + p[8].y) / 2 };
};

// Turns hand states into events: down, up, move (while pinched), swipe
Core.Gestures = class {
  constructor(o = {}) { this.o = Object.assign({ on: 0.24, off: 0.40, reach: 1.08, swipe: 1.5, cool: 700, lost: 180 }, o); this.pinched = false; this.n = 0; this.h = []; this.lastSwipe = -1e9; this.seen = -1e9; }
  step(h, t) {
    const ev = [];
    if (!h) {
      if (t - this.seen > this.o.lost) { if (this.pinched) { this.pinched = false; ev.push({ type: 'up', lost: true }); } this.h = []; this.n = 0; }
      return ev;
    }
    this.seen = t;
    if (!this.pinched) {
      this.n = h.pinch < this.o.on && h.reach > this.o.reach ? this.n + 1 : 0;
      if (this.n >= 2) { this.pinched = true; this.n = 0; this.sx = h.px; this.sy = h.py; this.h = []; ev.push({ type: 'down' }); }
    } else {
      this.n = h.pinch > this.o.off ? this.n + 1 : 0;
      ev.push({ type: 'move', dx: h.px - this.sx, dy: h.py - this.sy });
      if (this.n >= 2) { this.pinched = false; this.n = 0; ev.push({ type: 'up' }); }
    }
    if (!this.pinched && h.ext >= 4) {
      this.h.push({ t, x: h.x, y: h.y, s: h.size }); while (this.h.length && t - this.h[0].t > 260) this.h.shift();
      const a = this.h[0], dt = (t - a.t) / 1000;
      if (dt > 0.09 && t - this.lastSwipe > this.o.cool) {
        const vx = (h.x - a.x) / dt, vy = (h.y - a.y) / dt;
        if (Math.abs(vx) > this.o.swipe && Math.abs(vx) > 2 * Math.abs(vy) && Math.abs(h.x - a.x) > 0.16) { this.lastSwipe = t; this.h = []; ev.push({ type: 'swipe', dir: vx > 0 ? 'right' : 'left' }); }
      }
    } else this.h = [];
    return ev;
  }
};

// ---------- eye: find the dark pupil in an infrared close-up. g = Uint8 grey, w x h
Core.pupil = function (g, w, h) {
  // 1. blur with a running sum, so eyelashes and noise do not win
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + r; } }
  const box = (x0, y0, x1, y1) => (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
  // 2. best dark square with a brighter surround
  let best = null;
  for (const r of [0.05, 0.075, 0.11].map(f => Math.max(4, Math.round(f * w)))) {
    const R = Math.round(r * 1.9), st = Math.max(2, r >> 2);
    for (let y = R; y < h - R; y += st) for (let x = R; x < w - R; x += st) {
      const i = box(x - r, y - r, x + r, y + r), A = (2 * r) ** 2, B = (2 * R) ** 2, o = (box(x - R, y - R, x + R, y + R) * B - i * A) / (B - A);
      const s = o - i - 0.35 * i; if (!best || s > best.s) best = { s, x, y, r, i, o };
    }
  }
  if (!best || best.o - best.i < 14) return null;
  // 3. grow the dark blob from there
  const th = best.i + 0.42 * (best.o - best.i), m = new Uint8Array(w * h), st = [], lim = Math.round(best.r * 3.2);
  for (let y = best.y - 3; y <= best.y + 3; y++) for (let x = best.x - 3; x <= best.x + 3; x++) if (g[y * w + x] < th && !m[y * w + x]) { m[y * w + x] = 1; st.push(y * w + x); }
  while (st.length) { const q = st.pop(), x = q % w, y = (q / w) | 0;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * w + X; if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1 || Math.abs(X - best.x) > lim || Math.abs(Y - best.y) > lim || m[k] || g[k] >= th) continue; m[k] = 1; st.push(k); } }
  // 4. edge points of its outer outline (bright reflections inside are skipped), then an ellipse, dropping bad points twice
  let pts = [];
  let cx = 0, cy = 0, n = 0; for (let k = 0; k < w * h; k++) if (m[k]) { cx += k % w; cy += (k / w) | 0; n++; }
  if (n < 40) return null; cx /= n; cy /= n;
  for (let a = 0; a < 72; a++) { const c = Math.cos(a * Math.PI / 36), s = Math.sin(a * Math.PI / 36); let last = -1;
    for (let r = 0; r < lim * 1.4; r += 0.5) { const x = Math.round(cx + r * c), y = Math.round(cy + r * s); if (x < 0 || y < 0 || x >= w || y >= h) break; if (m[y * w + x]) last = r; }
    if (last > 1) { // sub-pixel edge: where the grey crosses the threshold
      const v = r => { const x = cx + r * c, y = cy + r * s, x0 = Math.max(0, Math.min(w - 2, Math.floor(x))), y0 = Math.max(0, Math.min(h - 2, Math.floor(y))), fx = x - x0, fy = y - y0;
        return (g[y0 * w + x0] * (1 - fx) + g[y0 * w + x0 + 1] * fx) * (1 - fy) + (g[(y0 + 1) * w + x0] * (1 - fx) + g[(y0 + 1) * w + x0 + 1] * fx) * fy; };
      let lo = last - 1.5, hi = last + 2.5; for (let i = 0; i < 9; i++) { const md = (lo + hi) / 2; v(md) < th ? lo = md : hi = md; }
      pts.push([cx + lo * c, cy + lo * s]); } }
  let e = null;
  for (let it = 0; it < 4; it++) { e = Core.ellipse(pts); if (!e) return null;
    const res = pts.map(p => Math.abs(e.dist(p[0], p[1]))), med = res.slice().sort((a, b) => a - b)[res.length >> 1], cut = Math.max(0.35, 2.6 * med);
    const keep = pts.filter((_, i) => res[i] <= cut); if (keep.length < 16 || keep.length === pts.length) break; pts = keep; }
  const ratio = e.b / e.a, r = Math.sqrt(e.a * e.b);
  if (ratio < 0.4 || r < 0.015 * w || r > 0.2 * w || pts.length < 20) return null;
  return { x: e.x, y: e.y, r, ratio, conf: Math.min(1, pts.length / 60) * Math.min(1, (best.o - best.i) / 40) };
};

Core.solve = function (A, b) { // least squares through the normal equations; A: rows, b: values
  const n = A[0].length, M = Array.from({ length: n }, () => new Float64Array(n + 1));
  for (let r = 0; r < A.length; r++) for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += A[r][i] * A[r][j]; M[i][n] += A[r][i] * b[r]; }
  for (let i = 0; i < n; i++) M[i][i] += 1e-9;
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]];
    if (Math.abs(M[i][i]) < 1e-14) return null;
    for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
  return M.map((r, i) => r[n] / r[i]);
};

Core.ellipse = function (pts) { // a x2 + b xy + c y2 + d x + e y = 1, on centred points
  if (pts.length < 8) return null;
  let mx = 0, my = 0; for (const p of pts) { mx += p[0]; my += p[1]; } mx /= pts.length; my /= pts.length;
  let s = 0; for (const p of pts) s += Math.hypot(p[0] - mx, p[1] - my); s /= pts.length; if (!s) return null;
  const q = Core.solve(pts.map(p => { const x = (p[0] - mx) / s, y = (p[1] - my) / s; return [x * x, x * y, y * y, x, y]; }), pts.map(() => 1)); if (!q) return null;
  const [a, b, c, d, e] = q, D = b * b - 4 * a * c; if (D >= 0) return null;
  const x0 = (2 * c * d - b * e) / D, y0 = (2 * a * e - b * d) / D, F = 1 + a * x0 * x0 + b * x0 * y0 + c * y0 * y0;
  const t = Math.hypot(a - c, b), l1 = (a + c + t) / 2, l2 = (a + c - t) / 2; if (F / l1 <= 0 || F / l2 <= 0) return null;
  const A = Math.sqrt(F / l2) * s, B = Math.sqrt(F / l1) * s, X = x0 * s + mx, Y = y0 * s + my;
  return { x: X, y: Y, a: Math.max(A, B), b: Math.min(A, B), dist: (x, y) => { const u = (x - X) / s, v = (y - Y) / s, k = Math.sqrt((a * u * u + b * u * v + c * v * v) / F); return (k - 1) * Math.hypot(x - X, y - Y) / Math.max(k, 1e-6); } };
};

// ---------- calibration: pupil position -> place on the screen (second-order fit)
Core.Calib = class {
  static f(x, y) { return [1, x, y, x * y, x * x, y * y]; }
  fit(S) { // S: [{x,y,sx,sy}]
    const n = S.length; if (n < 7) return false;
    this.mx = S.reduce((a, s) => a + s.x, 0) / n; this.my = S.reduce((a, s) => a + s.y, 0) / n;
    this.k = Math.max(1e-6, Math.sqrt(S.reduce((a, s) => a + (s.x - this.mx) ** 2 + (s.y - this.my) ** 2, 0) / n));
    const A = S.map(s => Core.Calib.f((s.x - this.mx) / this.k, (s.y - this.my) / this.k));
    this.cx = Core.solve(A, S.map(s => s.sx)); this.cy = Core.solve(A, S.map(s => s.sy)); return !!(this.cx && this.cy);
  }
  map(x, y) { const f = Core.Calib.f((x - this.mx) / this.k, (y - this.my) / this.k), d = c => f.reduce((a, v, i) => a + v * c[i], 0); return { x: d(this.cx), y: d(this.cy) }; }
};
Core.median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

// Where was the person looking a moment ago? The eye often leaves before the pinch is seen.
Core.Trail = class { constructor() { this.a = []; } push(t, x, y) { this.a.push({ t, x, y }); while (this.a.length > 2 && t - this.a[0].t > 1200) this.a.shift(); }
  at(t) { let b = this.a[0]; for (const p of this.a) { if (p.t > t) break; b = p; } return b || null; } };
if (typeof module !== 'undefined') module.exports = Core;
