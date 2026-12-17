'use strict';
// batch cv helpers (curses: Blotted Page, Lost Hour, Cracked Seal, Blood Debt)
const K = require('./r2kit'), { f } = K, Kit = require('./kit');
const D = (pp, close) => 'M' + pp.map(q => f(q[0]) + ',' + f(q[1])).join('L') + (close ? 'Z' : '');
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
// a dot marker for debugging (only when CV_DBG is set)
const dbg = (C, pts, col = '#0ff') => { if (!process.env.CV_DBG) return; for (const q of pts) if (q) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="5" fill="${col}"/>`); };
// a hairline split across a glowing band: a jagged dark crack from a to b with white-hot light leaking out of it
function split(C, a, b, { n = 9, amp = 3.5, seed = 3, hot = '#fff8e0', glow = '#ffe890' } = {}) { const r = Kit.rng(seed), d = norm([b[0] - a[0], b[1] - a[1]]), nn = [-d[1], d[0]], pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, j = (i === 0 || i === n) ? 0 : (r() - 0.5) * 2 * amp; pts.push([a[0] + (b[0] - a[0]) * t + nn[0] * j, a[1] + (b[1] - a[1]) * t + nn[1] * j]); }
  C.raw(`<path d="${D(pts)}" fill="none" stroke="${glow}" stroke-width="9" stroke-linecap="round" opacity="0.7" filter="url(#soft)"/><path d="${D(pts)}" fill="none" stroke="#1a1208" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(pts)}" fill="none" stroke="${hot}" stroke-width="1.3" stroke-linecap="round"/>`);
  return pts; }
// light leaking out of a split: short tapering rays thrown off both lips of the crack a..b, along +u and -u
function leak(C, a, b, u, { n = 7, L = 46, seed = 5, col = '#fff2b0' } = {}) { const r = Kit.rng(seed);
  for (let i = 0; i < n; i++) { const t = 0.12 + 0.76 * (i + r() * 0.6) / n, p = lerp(a, b, t), sg = i % 2 ? 1 : -1, l = L * (0.5 + r() * 0.7), sk = (r() - 0.5) * 0.5, d = norm([u[0] * sg + sk * u[1], u[1] * sg - sk * u[0]]), q = [p[0] + d[0] * l, p[1] + d[1] * l], w = 2.2 + r() * 2, nn = [-d[1] * w, d[0] * w];
    C.raw(`<path d="${D([[p[0] + nn[0], p[1] + nn[1]], q, [p[0] - nn[0], p[1] - nn[1]]], true)}" fill="${col}" opacity="0.75" style="mix-blend-mode:screen"/>`); } }
// a band blazing: an opaque ring of the course's colour laid over the band geometry Y.band returned (c, w across,
// u along the forearm), bowed round the limb, with a white-hot core line and a hard inked edge
function blaze(C, Bd, h, { col = '#3a78e0', hot = '#e8f4ff', dark = '#102a66', bow = 0.16 } = {}) { const { c, w, u, n } = Bd, ring = (k) => { const o = []; for (let i = 0; i <= 8; i++) { const v = -w / 2 + w * i / 8, x = v / (w / 2), b = w * bow * (1 - x * x); o.push([c[0] + u[0] * (k + b) + n[0] * v, c[1] + u[1] * (k + b) + n[1] * v]); } return o; };
  const A = ring(-h / 2), B = ring(h / 2), M = ring(0), poly = A.concat(B.slice().reverse());
  C.raw(`<path d="${D(poly, true)}" fill="${col}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/><path d="${D(ring(h / 4), false)}" fill="none" stroke="${dark}" stroke-width="${f(h * 0.3)}" opacity="0.35"/><path d="${D(M.slice(1, -1))}" fill="none" stroke="${hot}" stroke-width="${f(h * 0.26)}" stroke-linecap="round" opacity="0.95"/><path d="${D(M.slice(1, -1))}" fill="none" stroke="#ffffff" stroke-width="${f(h * 0.1)}" stroke-linecap="round"/>`);
  return { A, B, M }; }
// light thrown off something blazing: n thin tapering rays from radius r0 round c, each its own length
function rays(C, c, r0, n = 12, { L = 60, seed = 9, col = '#fff2b0', op = 0.6 } = {}) { const r = Kit.rng(seed);
  for (let i = 0; i < n; i++) { const a = (i + r() * 0.5) / n * Math.PI * 2, d = [Math.cos(a), Math.sin(a)], l = L * (0.4 + r()), p = [c[0] + d[0] * r0, c[1] + d[1] * r0], q = [p[0] + d[0] * l, p[1] + d[1] * l], w = 2 + r() * 2.5, nn = [-d[1] * w, d[0] * w];
    C.raw(`<path d="${D([[p[0] + nn[0], p[1] + nn[1]], q, [p[0] - nn[0], p[1] - nn[1]]], true)}" fill="${col}" opacity="${op}" style="mix-blend-mode:screen"/>`); } }
// a sewing needle: steel, its point at tip, running back along unit vector back for L px to the eye; inked, a lit
// side; returns the eye's centre (where the thread leaves)
function needle(C, tip, back, L = 70, { w = 3.6 } = {}) { const e = [tip[0] + back[0] * L, tip[1] + back[1] * L], n = [-back[1], back[0]];
  const body = [tip, [tip[0] + back[0] * L * 0.3 + n[0] * w / 2, tip[1] + back[1] * L * 0.3 + n[1] * w / 2], [e[0] + n[0] * w * 0.7, e[1] + n[1] * w * 0.7], [e[0] + back[0] * 4, e[1] + back[1] * 4], [e[0] - n[0] * w * 0.7, e[1] - n[1] * w * 0.7], [tip[0] + back[0] * L * 0.3 - n[0] * w / 2, tip[1] + back[1] * L * 0.3 - n[1] * w / 2]];
  const eye = [e[0] - back[0] * 7, e[1] - back[1] * 7];
  C.raw(`<path d="${D(body, true)}" fill="#c8ccd2" stroke="#16181c" stroke-width="2" stroke-linejoin="round"/><path d="${D([[tip[0] + back[0] * 6, tip[1] + back[1] * 6], [e[0] - back[0] * 12 + n[0] * w * 0.3, e[1] - back[1] * 12 + n[1] * w * 0.3]])}" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/><ellipse cx="${f(eye[0])}" cy="${f(eye[1])}" rx="${f(w * 0.25)}" ry="3.2" transform="rotate(${f(Math.atan2(back[1], back[0]) * 180 / Math.PI + 90)} ${f(eye[0])} ${f(eye[1])})" fill="#16181c"/>`);
  return eye; }
// a tallow candle lying along a..b (w thick), burnt down a little at both ends: cream wax body inked, a shaded under
// side and a lit upper side, each end a hollowed cup with the wick standing out of it, wax runs hanging from its
// under side near both ends (runs: [t, length] pairs). Returns { wickA, wickB, under(t) }.
function candle(C, a, b, w = 34, { runs = [[0.08, 30], [0.16, 18], [0.86, 22], [0.93, 40]], col = '#ead9b4', dark = '#a89068', lite = '#fff6e0', ink = '#2a1e10' } = {}) {
  const d = norm([b[0] - a[0], b[1] - a[1]]); let n = [-d[1], d[0]]; if (n[1] < 0) n = [-n[0], -n[1]];   // n points down (the under side)
  const P2 = (t, k) => [a[0] + (b[0] - a[0]) * t + n[0] * k * w / 2, a[1] + (b[1] - a[1]) * t + n[1] * k * w / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), cup = 9 / L;
  const top = [], bot = []; for (let i = 0; i <= 20; i++) { const t = i / 20; top.push(P2(t, -1)); bot.push(P2(t, 1)); }
  // ends: a shallow hollow (the burnt cup) at each end
  const endA = [P2(0, 1), P2(cup, 0.4), P2(cup * 1.2, 0), P2(cup, -0.4), P2(0, -1)], endB = [P2(1, -1), P2(1 - cup, -0.4), P2(1 - cup * 1.2, 0), P2(1 - cup, 0.4), P2(1, 1)];
  const body = top.concat(endB, bot.slice().reverse(), endA);
  let runsD = '';
  for (const [t, l] of runs) { const p0 = P2(t, 0.9), x = 5 + l * 0.08, q = [p0[0] + n[0] * l, p0[1] + n[1] * l];
    runsD += `<path d="M${f(p0[0] - d[0] * x)},${f(p0[1] - d[1] * x)} Q${f(p0[0] - d[0] * 3 + n[0] * l * 0.6)},${f(p0[1] - d[1] * 3 + n[1] * l * 0.6)} ${f(q[0] - d[0] * 4)},${f(q[1] - d[1] * 4)} A5 5 0 1 0 ${f(q[0] + d[0] * 4)},${f(q[1] + d[1] * 4)} Q${f(p0[0] + d[0] * 3 + n[0] * l * 0.6)},${f(p0[1] + d[1] * 3 + n[1] * l * 0.6)} ${f(p0[0] + d[0] * x)},${f(p0[1] + d[1] * x)}Z" fill="${col}" stroke="${ink}" stroke-width="2"/>`; }
  C.raw(`<path d="${D(body, true)}" fill="${col}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>${runsD}<path d="${D(body, true)}" fill="${col}" stroke="none"/>`);
  for (const [t, l] of runs) { const p0 = P2(t, 0.9), q = [p0[0] + n[0] * l, p0[1] + n[1] * l]; C.raw(`<path d="M${f(p0[0])},${f(p0[1])}L${f(q[0])},${f(q[1])}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><circle cx="${f(q[0] - d[0] * 1.5 - n[0] * 2)}" cy="${f(q[1] - d[1] * 1.5 - n[1] * 2)}" r="1.6" fill="${lite}"/>`); }
  const shade = []; for (let i = 0; i <= 20; i++) shade.push(P2(cup + (1 - 2 * cup) * i / 20, 0.45)); 
  C.raw(`<path d="${D(shade.concat(bot.slice(1, -1).reverse()), true)}" fill="${dark}" opacity="0.55"/><path d="${D(top.slice(2, -2).map(q => [q[0] + n[0] * w * 0.18, q[1] + n[1] * w * 0.18]))}" fill="none" stroke="${lite}" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`);
  // the wicks: a short black curl standing out of each cup, bending up
  const wick = (p, s) => { const e = [p[0] + d[0] * 10 * s, p[1] + d[1] * 10 * s - 6]; C.raw(`<path d="M${f(p[0])},${f(p[1])} Q${f(p[0] + d[0] * 8 * s)},${f(p[1] + d[1] * 8 * s)} ${f(e[0])},${f(e[1])}" fill="none" stroke="#120a06" stroke-width="3.4" stroke-linecap="round"/><circle cx="${f(e[0])}" cy="${f(e[1])}" r="2.4" fill="#ff9a3a"/>`); return e; };
  const wickA = wick(P2(cup * 1.1, 0), -1), wickB = wick(P2(1 - cup * 1.1, 0), 1);
  return { wickA, wickB, n, d, at: P2 }; }
// a falling drop of wax: a cream teardrop, point up, with its catch-light
function waxDrop(C, p, r = 5, { col = '#ead9b4', ink = '#2a1e10' } = {}) { C.raw(`<path d="M${f(p[0])},${f(p[1] - r * 2.4)} Q${f(p[0] + r * 1.1)},${f(p[1] - r * 0.4)} ${f(p[0] + r)},${f(p[1] + r * 0.2)} A${f(r)} ${f(r)} 0 1 1 ${f(p[0] - r)},${f(p[1] + r * 0.2)} Q${f(p[0] - r * 1.1)},${f(p[1] - r * 0.4)} ${f(p[0])},${f(p[1] - r * 2.4)}Z" fill="${col}" stroke="${ink}" stroke-width="1.8"/><circle cx="${f(p[0] - r * 0.35)}" cy="${f(p[1] - r * 0.1)}" r="${f(r * 0.3)}" fill="#fff"/>`); }
// wax that has landed on a flat top and run over its edge: a lumpy cream pool across the width w at c (squashed k),
// with runs hanging over the near edge (runs: [dx, length])
function waxPool(C, c, w, k = 0.28, runs = [[-0.3, 26], [0.15, 40]], { col = '#ead9b4', ink = '#2a1e10', seed = 4 } = {}) { const r = Kit.rng(seed), pts = [];
  for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2, rr = 1 + (r() - 0.5) * 0.3; pts.push([c[0] + Math.cos(t) * w / 2 * rr, c[1] + Math.sin(t) * w / 2 * k * rr]); }
  let rd = ''; for (const [dx, l] of runs) { const x = c[0] + dx * w, y0 = c[1] + w / 2 * k * Math.sqrt(Math.max(0, 1 - 4 * dx * dx)) - 2; rd += `<path d="M${f(x - 7)},${f(y0)} L${f(x - 4)},${f(y0 + l)} A5 5 0 1 0 ${f(x + 5)},${f(y0 + l)} L${f(x + 7)},${f(y0)}Z" fill="${col}" stroke="${ink}" stroke-width="1.8"/>`; }
  C.raw(`${rd}<path d="${K.smooth(pts, true, 0.5)}" fill="${col}" stroke="${ink}" stroke-width="2"/><path d="M${f(c[0] - w * 0.3)},${f(c[1] - w * 0.04)} q${f(w * 0.2)},${f(-w * 0.05)} ${f(w * 0.4)},0" stroke="#fff" stroke-width="2" fill="none" opacity="0.8"/>`); }
// sand running out of a crack at a and falling to the floor at y: a narrow stream that thins and frays as it falls,
// loose grains beside it, and a low cone of sand where it lands (its top lit, its foot in shade)
function sandFall(C, a, y, { w = 7, drift = 6, heap = 54, pile = true, seed = 3, col = '#d8bf86', dark = '#8a7040', lite = '#fff0c4' } = {}) { const r = Kit.rng(seed), b = [a[0] + drift, pile ? y - heap * 0.32 : y];
  const L = [], R = []; for (let i = 0; i <= 10; i++) { const t = i / 10, x = a[0] + drift * t * t, yy = a[1] + (b[1] - a[1]) * t, ww = w * (1 - 0.55 * t) * (0.9 + r() * 0.2); L.push([x - ww / 2, yy]); R.push([x + ww / 2, yy]); }
  const hp = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = b[0] - heap + heap * 2 * t, h = heap * 0.34 * Math.pow(Math.sin(Math.PI * t), 1.4) * (0.9 + r() * 0.15); hp.push([x, y - h]); }
  if (pile) C.raw(`<ellipse cx="${f(b[0])}" cy="${f(y + 2)}" rx="${f(heap * 1.1)}" ry="6" fill="#000" opacity="0.45" filter="url(#soft)"/>`);
  if (pile) C.raw(`<path d="${D(hp, false)}L${f(b[0] + heap)},${f(y)}L${f(b[0] - heap)},${f(y)}Z" fill="${col}" stroke="#2a1e10" stroke-width="2"/><path d="${D(hp.slice(6).concat([[b[0] + heap, y]]), false)}L${f(b[0])},${f(y)}Z" fill="${dark}" opacity="0.45"/><path d="${D(hp.slice(2, 7).map(q => [q[0] + 2, q[1] + 3]))}" stroke="${lite}" stroke-width="2" fill="none" opacity="0.8"/>`);
  C.raw(`<path d="${D(L.concat(R.slice().reverse()), true)}" fill="${col}" stroke="${dark}" stroke-width="1"/><path d="${D(L.map((q, i) => [q[0] + 1.5, q[1]]))}" stroke="${lite}" stroke-width="1.2" fill="none" opacity="0.8"/>`);
  for (let i = 0; i < 16; i++) { const t = r(), x = a[0] + drift * t * t + (r() - 0.5) * w * 3, yy = a[1] + (b[1] - a[1]) * t; C.raw(`<circle cx="${f(x)}" cy="${f(yy)}" r="${f(0.8 + r() * 1.2)}" fill="${lite}" opacity="0.85"/>`); }
  if (pile) for (let i = 0; i < 10; i++) { const x = b[0] + (r() - 0.5) * heap * 3, yy = y - r() * 4; C.raw(`<circle cx="${f(x)}" cy="${f(yy)}" r="${f(1 + r())}" fill="${col}" stroke="#2a1e10" stroke-width="0.6"/>`); }
  return { heapTop: hp[6], land: b }; }
// arm solver without a cache file (the shared solvers cache into other batches' folders): scans the upper arm and
// forearm of side s so that fistOf(R) lands nearest target; probe(pose) returns the measured rig. Coarse, then fine.
function reachArm(probe, fistOf, base, s, target, { ua = [-150, 60], fa = [-40, 120], score } = {}) { let best = null;
  const tryIt = (u, a) => { if (u < ua[0] || u > ua[1] || a < fa[0] || a > fa[1]) return; const pose = Object.assign({}, base, { ['upperarm_' + s]: u, ['forearm_' + s]: a }), R = probe(pose), q = fistOf(R);
    let d = Math.hypot(q[0] - target[0], q[1] - target[1]); if (score) d += score(R, pose); if (!best || d < best.d) best = { d, pose, q, u, a }; };
  for (let u = ua[0]; u <= ua[1]; u += 10) for (let a = fa[0]; a <= fa[1]; a += 10) tryIt(u, a);
  const c = best; for (let u = c.u - 8; u <= c.u + 8; u += 2) for (let a = c.a - 8; a <= c.a + 8; a += 2) tryIt(u, a);
  return best; }
// spilt sand lying on a floor from x0 to x1 at y: a low lumpy drift (lit top, shaded foot), thinning to nothing at
// both ends, loose grains round it; seen low, so it is only hgt high
function sandPile(C, x0, x1, y, hgt = 12, { seed = 6, col = '#d8bf86', dark = '#8a7040', lite = '#fff0c4' } = {}) { const r = Kit.rng(seed), top = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14, h = hgt * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.7 + r() * 0.5); top.push([x0 + (x1 - x0) * t, y - h]); }
  C.raw(`<ellipse cx="${f((x0 + x1) / 2)}" cy="${f(y + 1)}" rx="${f((x1 - x0) * 0.55)}" ry="5" fill="#000" opacity="0.35" filter="url(#soft)"/><path d="${K.smooth(top.concat([[x1, y + 2], [x0, y + 2]]), true, 0.4)}" fill="${col}" stroke="#2a1e10" stroke-width="1.8"/><path d="${D(top.slice(2, 12).map(q => [q[0], q[1] + 2.5]))}" fill="none" stroke="${lite}" stroke-width="1.8" opacity="0.8"/><path d="M${f(x0 + (x1 - x0) * 0.15)},${f(y)} L${f(x1 - (x1 - x0) * 0.15)},${f(y)}" stroke="${dark}" stroke-width="3" opacity="0.5"/>`);
  for (let i = 0; i < 12; i++) { const x = x0 - 20 + (x1 - x0 + 40) * r(), yy = y + (r() - 0.6) * 8; C.raw(`<circle cx="${f(x)}" cy="${f(yy)}" r="${f(0.9 + r() * 1.1)}" fill="${col}" stroke="#2a1e10" stroke-width="0.5"/>`); } }
module.exports = { D, lerp, norm, dbg, split, leak, blaze, rays, needle, candle, waxDrop, waxPool, sandFall, reachArm, sandPile };
