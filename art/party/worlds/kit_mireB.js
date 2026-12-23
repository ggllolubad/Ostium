// The Rotmire's second half at the newest standard (2026-12-23): what the fen does to people and things, drawn once for all of them.
// Everything draws into the current bone, facing right, light from the upper right. Built on kit_barrow2.js (form, CL, LE, SK, rags, mould).
//   mud()      the wet black peat they stand in: a contact shadow, clods, a skin of duckweed, no slab
//   blister()  a ripe pustule: a tight dome on an angry patch, light on one side, never a ring
//   bracket()  a shelf fungus from the side: a thick lip, banded back, pores below
//   moss()     moss lying along an edge in cushions; caps(): a troop of small toadstools
//   eel()      an eel alive, eelDry(): one dried on the pole; leech(): a fat leech hanging
//   caked()    mud climbing a leg in splashes and dried plates; bites(): old eel bites, half moons of dots
//   band()     a strap or belt along a line, with its thickness, stitches and buckle; cord(): thin twine with a knot
'use strict';
const B = require('./kit_barrow2');
const { G, W3, E, INK, F2, F3, V2, pal, clip, rnd, form } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const M = {
  skin: pal('#9c8262', { d: '#5f4a3b', dd: '#2c211e', l: '#d2b88c' }), skinF: pal('#77614b', { d: '#483930', dd: '#231b1a', l: '#a58c69' }),
  canvas: pal('#7d765b', { d: '#4a4638', dd: '#24231e', l: '#b3aa84' }), wool: pal('#5d4a3a', { d: '#372c26', dd: '#1a1615', l: '#8c7358' }), peat: pal('#4a3a2e', { d: '#2a221d', dd: '#141110', l: '#775f49' }),
  linen: pal('#a39a7e', { d: '#625b4b', dd: '#302d28', l: '#d8cfae' }), leather: pal('#5c412c', { d: '#33241b', dd: '#18110f', l: '#93704b' }), black: pal('#39352f', { d: '#211f1d', dd: '#0f0e0e', l: '#66604f' }),
  olive: pal('#5b5c3e', { d: '#353728', dd: '#191b15', l: '#8c8c5e' }), rust: pal('#754a32', { d: '#432b22', dd: '#1f1514', l: '#a87750' }), wood: pal('#6f5a40', { d: '#3d3126', dd: '#1c1613', l: '#a68b61' }), oak: pal('#352d27', { d: '#1e1a18', dd: '#0d0c0c', l: '#64564a' }),
  willow: pal('#8b7748', { d: '#4d4029', dd: '#231d15', l: '#c4ac6d' }), iron: G.P.iron, bile: pal('#868a50', { d: '#545a34', dd: '#262b1b', l: '#c6c48c' }), bone: pal('#c0b490', { d: '#7a6d56', dd: '#3a332b', l: '#ece3c4' }), pewter: { c: '#7f827d', d: '#474a4a', dd: '#202324', l: '#b8bab0', h: '#f0f1e6' },
};
const fig = (seed, o = {}, k = 1) => B.fig(seed, Object.assign({ shadowTint: '#201b1c', mud: '#1b1712', grimeY: 99999 }, o), k);
const fo = (f, l, w, c, o) => V2.fold(f, l, w, c, o);
const wob = (f, q, r) => q.map(p => [p[0] + (f.r() - 0.5) * r, p[1] + (f.r() - 0.5) * r, p[2] || 0]);

// ---- the ground: black peat, wet. c its middle, rx how far it runs
function mud(f, c, rx, ry = 12, o = {}) {
  const k = o.k || 1;
  f.flat(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; return [c[0] + Math.cos(a) * rx * rnd(f, 0.88, 1.1), c[1] + Math.sin(a) * ry * rnd(f, 0.7, 1.1)]; }), '#0d0b0a', { op: 0.42 });
  f.flat(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return [c[0] + Math.cos(a) * rx * 0.8 * rnd(f, 0.9, 1.08), c[1] - 1 + Math.sin(a) * ry * 0.62 * rnd(f, 0.8, 1.15)]; }), '#17120e', { op: 0.75 });
  for (let i = 0; i < (o.n ?? 16); i++) { const x = c[0] + rnd(f, -0.95, 0.95) * rx, y = c[1] + rnd(f, -0.55, 0.65) * ry, w = rnd(f, 5, 15) * k;
    if (i % 3) { f.stroke([[x - w * 1.6, y], [x, y - 1.3 * k], [x + w * 1.6, y + 0.6 * k]], 2 * k, i % 2 ? '#6f7358' : '#85836d', { op: 0.55 }); }
    else { f.flat([[x - w * 0.7, y + 2 * k, 1], [x - w * 0.5, y - w * 0.3], [x + w * 0.1, y - w * 0.42], [x + w * 0.6, y - w * 0.1], [x + w * 0.8, y + 2 * k, 1]], ['#34281f', '#45362a', '#2a211b'][i % 9 / 3 | 0], { stroke: INK, sw: 1.3 * k }); f.stroke([[x - w * 0.3, y - w * 0.24], [x + w * 0.1, y - w * 0.32], [x + w * 0.5, y - w * 0.08]], 1.4 * k, '#7a654d', { op: 0.7 }); } }
  for (let i = 0; i < (o.weed ?? 22); i++) { const x = c[0] + rnd(f, -1, 1) * rx, y = c[1] + rnd(f, -0.6, 0.7) * ry; f.flat(ell([x, y], rnd(f, 1.4, 3) * k, rnd(f, 0.8, 1.5) * k, 0, 6), i % 3 ? '#6d7840' : '#939c58', { op: 0.85 }); }
}
// ---- a ripe blister. r its size; the skin round it p; dir: which way it stands out (default up off the form)
function blister(f, c, r, p = M.skin, o = {}) {
  const a = o.a ?? rnd(f, -0.7, 0.7), sy = o.sy ?? rnd(f, 0.7, 1), g0 = o.c || M.bile, t = f.r(), g = { c: mix(g0.c, p.c, 0.1 + t * 0.35), d: mix(g0.d, p.d, 0.3), l: mix(g0.l, p.l, t * 0.6) }, F = v => frame(c, a, r)(v.map(q => [q[0], q[1] * sy, q[2] || 0])), w = (v, e = 0.12) => v.map(q => [q[0] + rnd(f, -e, e), q[1] + rnd(f, -e, e)]);
  f.flat(F(w([[-2.0, 0.35], [-1.3, -0.85], [0.2, -1.5], [1.6, -0.8], [2.0, 0.3], [1.1, 1.4], [-0.6, 1.5]], 0.4)), mix(p.d, '#6e362c', 0.5), { op: 0.42 });
  f.flat(F(w([[-1.3, 0.3], [-0.9, -0.7], [0.1, -1.15], [1.0, -0.7], [1.36, 0.2], [0.8, 1.0], [-0.5, 1.06]], 0.2)), mix(p.d, '#5e2c26', 0.6), { op: 0.5 });
  f.flat(F(w([[-1, 0.28], [-0.82, -0.5], [-0.1, -0.95], [0.72, -0.68], [1.02, 0.05], [0.7, 0.72], [-0.2, 0.86], [-0.8, 0.7]], 0.14)), g.c, { stroke: INK, sw: Math.max(0.9, r * 0.13) });
  f.flat(F([[-0.94, 0.3], [-0.72, -0.2], [-0.3, 0.2], [0.4, 0.34], [0.9, 0.12], [0.62, 0.66], [-0.2, 0.8], [-0.76, 0.64]]), g.d, { op: 0.9 });
  f.flat(F([[0.0, -0.72], [0.52, -0.56], [0.72, -0.12], [0.36, -0.2]]), g.l, { op: 0.85 }); if (r > 6) f.flat(F([[0.24, -0.56], [0.44, -0.5], [0.5, -0.34], [0.36, -0.4]]), '#f0eed2');
  if (o.burst) { f.flat(F([[-0.4, -0.3, 1], [0.1, -0.2], [0.4, 0.4, 1], [0, 0.3]]), '#3a1f18', { op: 0.95 }); f.stroke([c, add(c, [r * 0.2, r * 1.5]), add(c, [0, r * 3])], r * 0.5, g.l, { op: 0.65 }); }
}
// ---- a shelf fungus growing out of p toward angle a (0: to the right), s its reach
function bracket(f, p, a, s, o = {}) {
  const col = o.col || ['#a08a58', '#8d7347', '#b09a66'][Math.floor(f.r() * 3)], up = o.up ?? 1, F = q => frame(p, a, s)(q.map(z => [z[0], z[1] * up, z[2] || 0])), j = () => rnd(f, -0.05, 0.05), sw = Math.max(1.1, Math.min(2.4, s * 0.075));
  const top = [[-0.12, -0.42 + j()], [0.3, -0.5 + j()], [0.72, -0.36 + j()], [1.0, -0.1 + j()], [1.04, 0.1]], und = [[0.8, 0.26 + j()], [0.4, 0.34], [-0.1, 0.36]];
  f.flat(F([...top, ...und]).map(q => add(q, [-1, s * 0.14])), '#0d0b0a', { op: 0.35 });
  f.flat(F([...top, ...und]), col, { stroke: INK, sw });
  f.flat(F([[1.02, 0.02], [0.7, 0.08], [0.3, 0.1], [-0.12, 0.08], [-0.1, 0.36], [0.4, 0.34], [0.8, 0.26], [1.04, 0.1]]), o.pore || '#cfc094'); f.flat(F([[0.6, 0.18], [0.2, 0.2], [-0.12, 0.18], [-0.1, 0.36], [0.4, 0.34], [0.74, 0.26]]), mix(o.pore || '#cfc094', '#3a2c20', 0.5), { op: 0.7 });
  for (const [k, c, w] of [[0.8, mix(col, '#2a1d16', 0.6), 0.09], [0.56, mix(col, '#fff2cc', 0.4), 0.07], [0.36, mix(col, '#2a1d16', 0.5), 0.08]]) f.stroke(F([[-0.1, -0.42 + (1 - k) * 0.5], [0.34 * k + 0.02, -0.5 * k - 0.02 + (1 - k) * 0.14], [0.84 * k, -0.28 * k], [1.0 * k, 0.03]]), s * w, c, { op: 0.75 });
  f.line(F([[1.0, 0.03], [0.7, 0.09], [0.3, 0.11], [-0.12, 0.09]]), sw * 0.8, INK, { op: 0.75 });
  if (o.moss) for (let i = 0; i < 4; i++) { const q = F([[rnd(f, 0, 0.6), -0.44]])[0]; f.flat(ell(q, s * 0.12, s * 0.07, 0, 6), '#6d7840', { op: 0.9 }); }
}
// ---- moss along an edge (left to right as it lies): cushions in three greens, hanging threads below if o.hang
function moss(f, pts, h, o = {}) {
  const P = B.walk(F2.spline(pts, 4), h * 0.9), n = P.length - 1, C = o.cols || ['#4a5128', '#626a34', '#7f8646', '#a0a45c'];
  if (o.hang) P.forEach((p, i) => { if (f.r() < o.hang) { const l = h * rnd(f, 1.2, 3.4), x = rnd(f, -3, 3); f.stroke([p, add(p, [x * 0.4, l * 0.5]), add(p, [x, l])], h * 0.34, C[i % 2], { op: 0.95 }); } });
  for (let k = 0; k < 2; k++) P.forEach((p, i) => { const e = Math.min(1, Math.sin(Math.PI * (0.05 + 0.9 * i / n)) * 1.8), r = h * e * rnd(f, 0.5, 0.95) * (k ? 0.75 : 1), c = add(p, [rnd(f, -2, 2), k ? -h * 0.25 * e : 0]), q = Array.from({ length: 8 }, (_, j) => { const a = j / 8 * 6.283; return [c[0] + Math.cos(a) * r * rnd(f, 0.9, 1.35), c[1] + Math.sin(a) * r * rnd(f, 0.55, 0.85)]; });
    f.flat(q, C[k + (f.r() < 0.4 ? 1 : 0)], k ? {} : { stroke: '#14160c', sw: 1.4 }); for (let j = 0; j < 5; j++) { const a = -2.7 + j * 0.55, l = r * rnd(f, 0.9, 1.4); f.line([[c[0] + Math.cos(a) * r * 0.4, c[1] + Math.sin(a) * r * 0.3], [c[0] + Math.cos(a) * l, c[1] + Math.sin(a) * l * 0.8]], 1.2, C[j % 2 ? 3 : 0], { op: 0.85 }); } });
}
// a toadstool in the fen's browns (kit_foe3.js has the garden's violet one)
function toadstool(f, p, a, s, col, o = {}) {
  const q = frame(p, a, s), t = o.tip ?? 0.24, w = o.w || 1, h = o.h || 1, dk = mix(col, '#2a1f18', 0.62), lt = mix(col, '#fffaf0', 0.55), b = o.bend || 0, st = o.stem || 46;
  const S = W3.rib([[0, 6], [b * 0.4, -st * 0.45], [b, -st]], [8.4, 6.2, 6.6], 8).band(0, 1, 1, -1, 12); f.part(q(S), { fill: '#b5a888', shadow: '#5c4d3a', light: '#e8dcba', shade: 0.42, inkW: 1.6, inkHeavy: 3, cast: false }); for (const x of [-3, 1]) f.stroke(q([[x, 0], [x + b * 0.4, -st * 0.4], [x + b, -st * 0.86]]), 1.8 * s, '#5c4d3a', { op: 0.65 });
  const y = -st, c = v => v.map(z => [z[0] * w + b, z[1] * h + y, z[2] || 0]);
  f.part(q(c([[-9, 6], [0, 3], [9, 6], [12, 15], [4, 12], [0, 17], [-5, 12], [-12, 15]])), { fill: '#c9ba98', shadow: '#5c4d3a', shade: 0.4, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false });
  const rim = [[-32, 0], [-18, 9 * t * 2.4], [0, 12 * t * 2.4], [18, 9 * t * 2.4], [32, 0]];
  f.part(q(c([[-33, 1], [-31, -14], [-18, -28], [0, -33], [19, -28], [31, -13], [33, 1], [18, 6], [0, 8], [-18, 6]])), { fill: col, shadow: dk, light: lt, shade: 0.4, maxShade: 11 * s, inkW: 1.8, inkHeavy: 3.6, castOp: 0.4 });
  if (t > 0) { f.flat(q(c([...rim, [18, -4], [0, -6], [-18, -4]])), '#a8977a', { stroke: INK, sw: 1.4 }); for (let i = -5; i <= 5; i++) f.line(q(c([[i * 5.6, -3 + Math.abs(i) * 0.5], [i * 3.2, 9 * t * 2.2 - Math.abs(i) * 0.6]])), 1.3, '#43362a', { op: 0.8 }); }
  for (const [x, yy, r] of o.spots || [[-14, -18, 4.6], [3, -25, 4], [16, -15, 4.8], [-23, -8, 3], [6, -11, 3.2]]) f.flat(q(c([[x - r, yy + r * 0.3], [x - r * 0.3, yy - r * 0.6], [x + r * 0.8, yy - r * 0.4], [x + r * 0.9, yy + r * 0.4], [x, yy + r * 0.7]])), lt, { op: o.spot ?? 0.28 });
  f.stroke(q(c([[-20, -21], [-4, -29], [14, -27]])), 3.4 * s, '#fffdf4', { op: 0.5 });
}
// a troop of small toadstools: [x, y, angle, size, colour]
const caps = (f, L) => { for (const [x, y, a, s, c, o] of L) toadstool(f, [x, y], a, s, c || '#a58a58', Object.assign({ stem: 30, tip: 0.2 }, o)); };
// ---- EELS. pts: from the tail (or where it is tied) to the head; w its girth
function eelDry(f, pts, w, o = {}) {
  const c = o.c || '#2f2a24', C = F2.spline(pts, 6), n = C.length, hw = C.map((_, i) => { const t = i / (n - 1); return w / 2 * Math.min(1, 0.32 + t * 1.6) * (t > 0.9 ? 1 - (t - 0.9) * 3.4 : 1) * (1 + 0.16 * Math.sin(t * 17 + (o.ph || 0)) + 0.06 * Math.sin(t * 41)); }), L = [], R = [];
  C.forEach((p, i) => { const d = norm(sub(C[Math.min(n - 1, i + 1)], C[Math.max(0, i - 1)])), q = [-d[1], d[0]]; L.push(add(p, mul(q, hw[i]))); R.push(add(p, mul(q, -hw[i]))); });
  const s = ((L[0][0] - R[0][0]) * f.L[0] + (L[0][1] - R[0][1]) * f.L[1]) > 0, A = s ? L : R, D = s ? R : L; f.flat([...L, ...R.slice().reverse()], c, { stroke: INK, sw: Math.max(1.6, w * 0.13) });
  f.flat([...C.map((p, i) => lerp(p, D[i], 0.15)), ...D.slice().reverse()], '#120f0e', { op: 0.75 }); f.stroke(A.map((p, i) => lerp(p, C[i], 0.4)).slice(2, n - 3), w * 0.2, '#8c8064', { op: 0.75 });
  for (let i = 3; i < n - 3; i += 2) f.line([lerp(L[i], C[i], 0.15), add(C[i], [0, w * 0.08]), lerp(R[i], C[i], 0.15)], Math.max(0.9, w * 0.06), i % 4 === 3 ? '#0e0c0b' : '#6d6350', { op: 0.65 });
  const e = C[n - 1], d = norm(sub(e, C[n - 4])), q = [-d[1], d[0]]; f.line([add(add(e, mul(q, w * 0.24)), mul(d, -w * 0.5)), add(e, mul(d, -w * 0.12)), add(add(e, mul(q, -w * 0.1)), mul(d, w * 0.05))], Math.max(1, w * 0.09), '#b9ab86', { op: 0.8 }); f.flat(ell(add(e, mul(d, -w * 0.62)), w * 0.09, w * 0.07, 0, 6), '#b9ab86', { op: 0.8 });
}
function eel(f, pts, w, o = {}) {
  const R = W3.rib(pts, pts.map((_, i) => { const t = i / (pts.length - 1); return w / 2 * (o.head ? Math.min(1, 0.25 + t * 2.2) * (t > 0.93 ? 0.7 : 1) : Math.max(0.08, 1 - 0.9 * Math.pow(t, 1.6))); }), 8), p = R.band(0, 1, 1, -1, 30), c = o.p || pal('#4c4f38', { d: '#2c2f25', dd: '#141612', l: '#8a8f64' });
  form(f, p, { fill: c.c, shadow: c.d, light: c.l, shade: 0.1, maxShade: 3, inkW: 1.7, inkHeavy: 3, hatch: false, cast: true }, () => { const s = R.at(0.5).n; const u = s[0] * f.L[0] + s[1] * f.L[1] > 0 ? 1 : -1; f.flat(R.band(0, 1, -u * 0.05, -u * 1.3), c.dd, { op: 0.55 }); f.flat(R.band(0, 1, -u * 0.5, -u * 1.3), '#a49d74', { op: 0.55 }); f.stroke(R.edge(0.05, 0.95, u * 0.45, 20), w * 0.16, '#d5dab8', { op: 0.75 }); });
  return R;
}
// a LEECH sucked fast at p, hanging: bent as a drop bends, ribbed, glossy. l length, w girth, dx how far the tail swings
function leech(f, p, l, w, dx = 0, o = {}) {
  const q = [p, add(p, [dx * 0.1 - w * 0.12, l * 0.22]), add(p, [dx * 0.5, l * 0.6]), add(p, [dx, l])], R = W3.rib(q, [w * 0.24, w * 0.34, w * 0.52, w * 0.3], 8), e = R.at(1), b = [...R.edge(0, 1, 1, 12), add(e.p, mul(e.d, w * 0.24)), ...R.edge(0, 1, -1, 12).reverse()];
  f.flat(b.map(z => add(z, [-2, 3])), '#0b0909', { op: 0.35 }); f.flat(b, o.c || '#1d1b1c', { stroke: INK, sw: Math.max(1.5, w * 0.12) });
  clip(f, b, () => { f.flat(R.band(0, 1, 0.1, 1.3, 10), '#3d3834', { op: 0.9 }); f.flat(R.band(0.1, 1, 0.0, -0.3, 10), '#5d3a24', { op: 0.55 }); for (let i = 1; i < 11; i++) { const u = i / 11; f.line([R.on(u, 1), R.on(u + 0.03, 0), R.on(u, -1)], Math.max(1, w * 0.07), '#0a0909', { op: 0.75 }); } f.stroke(R.edge(0.2, 0.5, 0.45, 5), w * 0.16, '#e2e2d8', { op: 0.9 }); f.stroke(R.edge(0.6, 0.86, 0.5, 5), w * 0.12, '#b9bab0', { op: 0.8 }); });
  f.flat(ell(p, w * 0.34, w * 0.2, 0, 8), '#2b1716', { stroke: INK, sw: 1.2 });
}
// ---- mud on a limb from a to b (b lower), h half its width, from t0 down: plates low, splashes above
function caked(f, a, b, h, t0 = 0.4, o = {}) {
  const cols = ['#2b2119', '#43352a', '#5b4938']; const n = o.n ?? 34;
  for (let i = 0; i < n; i++) { const t = t0 + (1.06 - t0) * Math.sqrt(f.r()), u = rnd(f, -1, 1) * h, r = (0.9 + 3.6 * (t - t0) * f.r() / (1.06 - t0)) * (o.k || 1), c = lp(a, b, t, u); if (c[1] > (o.max ?? 1e9)) continue; f.flat([add(c, [-r * 1.3, 0]), add(c, [-r * 0.2, -r]), add(c, [r * 1.4, -r * 0.3]), add(c, [r * 0.8, r * 0.9]), add(c, [-r * 0.7, r])], cols[i % 3], { op: 0.85 }); if (i % 6 === 0 && c[1] + r * 4 < (o.max ?? 1e9)) f.stroke([c, add(c, [0.5, r * 2.4]), add(c, [0, r * 4])], r * 0.9, cols[0], { op: 0.7, taper: 'start' }); }
}
// old bites: two facing half moons of small scars
function bites(f, L, p = M.skin) { for (const [x, y, r, a] of L) { const F = frame([x, y], a, r); for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const t = -0.9 + i * 0.45, q = F([[Math.sin(t) * 1.1, s * (0.35 + 0.5 * Math.cos(t))]])[0]; f.flat(ell(q, r * 0.16, r * 0.12, a, 6), p.dd, { op: 0.8 }); } } }
// ---- a strap or belt along a line
function band(f, l, w, p = M.leather, o = {}) {
  const R = W3.rib(l, l.map(() => w / 2), 8); if (o.cast !== false) f.stroke(R.C.map(q => add(q, [-1.5, w * 0.42])), w * 1.05, '#0d0a0a', { op: 0.45 }); const b = R.band(0, 1, 1, -1, 22), k = w / 14;
  form(f, b.map((q, i) => i === 0 || i === 22 || i === 23 || i === 45 ? [...q, 1] : q), B.LE(f, p, { inkW: 1.6 * Math.max(1, k * 0.8), inkHeavy: 2.8 * Math.max(1, k * 0.8), maxShade: 3, cast: false }), () => { const s = R.at(0.5).n, u = s[0] * f.L[0] + s[1] * f.L[1] > 0 ? 1 : -1; f.flat(R.band(0, 1, -u * 0.35, -u * 1.3), p.dd, { op: 0.55 }); f.line(R.edge(0, 1, u * 0.62, 22), 1.6 * k, p.l, { op: 0.75 }); for (let i = 0; i < R.L / 22; i++) { const u0 = f.r(); f.stroke([R.on(u0, -0.8), R.on(u0 + 0.01, 0), R.on(u0, 0.7)], 1.4 * k, p.dd, { op: 0.6 }); } });
  if (o.stitch !== false && w > 9) f.line(R.edge(0.02, 0.98, 0.6, 22), 1.1 * k, '#b89f72', { dash: '4 4', op: 0.7 });
  if (o.buckle != null) { const q = R.at(o.buckle), F = frame(q.p, Math.atan2(q.d[1], q.d[0]), w), z = [[-0.46, -0.72, 1], [0.46, -0.72, 1], [0.46, 0.72, 1], [-0.46, 0.72, 1]], z2 = [...z, z[0]]; f.line(F(z2), w * 0.38, INK, { straight: true }); f.line(F(z2), w * 0.2, M.iron.l, { straight: true }); f.line(F([[-0.4, -0.7], [0.4, -0.7]]), w * 0.07, '#ded9c8', { straight: true }); f.line(F([[-0.4, 0], [0.62, 0.04]]), w * 0.24, INK); f.line(F([[-0.4, 0], [0.6, 0.04]]), w * 0.12, M.iron.l); }
  return R;
}
const cord = (f, l, w = 2.6, col = '#a8966c') => { f.line(l, w + 2.2, INK); f.line(l, w, col); f.line(l.map(q => add(q, [-w * 0.15, w * 0.2])), w * 0.4, mix(col, '#20160f', 0.6), { dash: `${w} ${w * 0.9}`, op: 0.8 }); };
const knot = (f, p, r = 5, col = '#a8966c', tails = 2) => { for (let i = 0; i < tails; i++) { const s = i % 2 ? 1 : -1; cord(f, [p, add(p, [s * r * 0.7, r * 1.6]), add(p, [s * r * (0.9 + i * 0.3), r * (3 + i * 0.6)])], r * 0.45, col); } f.flat([add(p, [-r, -r * 0.2]), add(p, [-r * 0.3, -r * 0.8]), add(p, [r * 0.7, -r * 0.6]), add(p, [r, r * 0.3]), add(p, [r * 0.2, r * 0.8]), add(p, [-r * 0.8, r * 0.6])], col, { stroke: INK, sw: 1.4 }); f.line([add(p, [-r * 0.6, r * 0.2]), add(p, [0, -r * 0.2]), add(p, [r * 0.6, r * 0.1])], 1.1, mix(col, '#20160f', 0.6)); };
// a sewn patch: c, angle, half sizes, cloth, thread
function patch(f, c, a, w, h, p, thread = '#cfc096') { const F = frame(c, a, 1), q = wob(f, [[-w, -h, 1], [w * 0.95, -h * 1.06, 1], [w * 1.03, h * 0.94, 1], [-w * 0.95, h, 1]], 2); form(f, F(q), B.CL(f, p, { cast: false, inkW: 1.4, inkHeavy: 2.2, maxShade: 4 }), () => { f.flat(F([[-w, h * 0.2], [w, 0], [w, h * 1.2], [-w, h * 1.2]]), p.d, { op: 0.55 }); }); for (let i = 0; i < 4; i++) { const n = Math.max(2, Math.round((i % 2 ? h : w) / 4)); for (let k = 0; k < n; k++) { const m = lerp(q[i], q[(i + 1) % 4], (k + 0.5 + rnd(f, -0.2, 0.2)) / n), z = mul(norm([m[0] / w, m[1] / h]), 3.4); f.line(F([sub(m, z), add(m, z)]), 1.4, thread); } } }
// the rot that climbs from a hem: dark wet, spots of mould, holes with threads. y0: where it begins, x0, x1, y1 its foot
function rot_(f, x0, x1, y0, y1, o = {}) { const n = 9, e = Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + rnd(f, -0.25, 0.3) * (y1 - y0)]); f.flat([...e, [x1 + 20, y1 + 30], [x0 - 20, y1 + 30]], '#17130f', { op: o.op ?? 0.5 }); f.flat([...e.map(p => [p[0] + 6, p[1] + (y1 - p[1]) * 0.5]), [x1 + 20, y1 + 30], [x0 - 20, y1 + 30]], '#0f0d0b', { op: (o.op ?? 0.5) * 0.7 }); for (let i = 0; i < (o.spots ?? 26); i++) { const p = [rnd(f, x0, x1), y1 - Math.pow(f.r(), 1.4) * (y1 - y0) * 1.1], r = rnd(f, 1, 3); f.flat(ell(p, r * 1.2, r * 0.8, 0, 6), ['#7f8a58', '#a3a878', '#5a6440'][i % 3], { op: 0.75 }); } }
// a rotted hem along pts: long hanging strips, shallow bites, a run that is nearly whole; never a row of teeth
function hem(f, pts, d, dir = [0, 1], o = {}) {
  const P = B.walk(pts, 5), n = P.length, out = [[...P[0], 1]]; let i = 1 + Math.floor(f.r() * 2);
  while (i < n - 2) { const t = f.r(), w = t < 0.35 ? 2 + Math.floor(f.r() * 2) : 3 + Math.floor(f.r() * 5), k = Math.min(n - 2, i + w), hd = v => mul([dir[0] + rnd(f, -0.12, 0.12), dir[1]], d * v);
    if (t < 0.35) { out.push(add(P[i], hd(rnd(f, -0.25, 0)))); out.push([...add(P[Math.min(n - 1, i + 1)], hd(rnd(f, 0.6, 1.15))), 1]); if (w > 2) out.push([...add(P[k], hd(rnd(f, 0.4, 0.9))), 1]); out.push([...add(P[k], hd(rnd(f, -0.2, 0.05))), 1]); }
    else { const v = rnd(f, 0.1, 0.4); out.push([...add(P[i], hd(v)), 1]); if (w > 4) out.push(add(P[(i + k) >> 1], hd(v + rnd(f, -0.08, 0.12)))); out.push([...add(P[k], hd(v + rnd(f, -0.1, 0.15))), 1]); if (f.r() < 0.5) out.push([...add(P[k], hd(rnd(f, -0.35, -0.1))), 1]); }
    i = k + 1; }
  out.push([...P[n - 1], 1]); return out;
}
// a colony of furred cushions round c, in the fen's drab greens (kit_barrow2.js has the cold one)
function mould(f, c, rx, ry, o = {}) {
  const n = o.n ?? Math.round(5 + rx * ry / 60), k = o.k ?? 1, L = Array.from({ length: n }, () => { const a = f.r() * 6.283, r = Math.pow(f.r(), 0.6); return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r, (1.1 - r * 0.6) * rnd(f, 3.4, 6.4) * k]; }).sort((a, b) => a[1] - b[1]);
  f.flat(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283; return [c[0] + Math.cos(a) * rx * rnd(f, 0.8, 1.15), c[1] + Math.sin(a) * ry * rnd(f, 0.8, 1.2) + 1.5 * k]; }), '#20281f', { op: 0.55 });
  L.forEach(([x, y, r], i) => { const col = ['#565c3a', '#6d7246', '#8a8c5c', '#a3a077', '#454a30'][Math.floor(f.r() * 5)], q = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283; return [x + Math.cos(a) * r * rnd(f, 0.9, 1.3), y + Math.sin(a) * r * rnd(f, 0.6, 0.9)]; });
    f.flat(q, col, { stroke: '#1b2119', sw: 0.9 * k }); f.flat([[x - r * 0.9, y + r * 0.1], [x, y + r * 0.2], [x + r * 0.9, y + r * 0.1], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.7]], mix(col, '#12180f', 0.55), { op: 0.65 });
    for (let j = 0; j < 7; j++) { const a = -2.8 + j * 0.42 + rnd(f, -0.15, 0.15), l = r * rnd(f, 1.15, 1.75); f.line([[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.4], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.9]], 0.9 * k, j % 2 ? mix(col, '#cfc592', 0.5) : mix(col, '#1a2016', 0.4)); }
    if (i % 4 === 1) { const e = [x + rnd(f, -3, 3) * k, y - r * 2.1]; f.line([[x, y - r * 0.5], e], 1 * k, '#b3ad88'); f.flat(ell(e, 1.5 * k, 1.3 * k, 0, 6), '#c4bd96', { stroke: '#1b2119', sw: 0.6 * k }); } });
}
// a bare limb on a centre line R (W3.rib), open at both ends so it runs on into the hand or sleeve: inked down its two sides only. p its colours
function flesh(f, R, p, inside, o = {}) {
  const u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, b = R.band(u0, u1, 1, -1, 18), s = R.at((u0 + u1) / 2).n, up = s[0] * f.L[0] + s[1] * f.L[1] > 0 ? 1 : -1;
  form(f, b, B.SK(f, p, { inkW: 0, inkHeavy: 0 }), () => { if (o.light !== false) { f.flat(R.band(u0, u1, -up * 0.16, -up * 1.2), p.d, { op: 0.8 }); f.flat(R.band(u0, u1, -up * 0.56, -up * 1.2), p.dd, { op: 0.5 }); f.flat(R.band(u0 + 0.12, u1 - 0.1, up * 0.34, up * 0.74), p.l, { op: 0.5 }); } if (inside) inside(up); });
  f.line(R.edge(u0, u1, up, 18), o.w0 ?? 1.9, INK); f.line(R.edge(u0, u1, -up, 18), o.w1 ?? 3.2, INK);
}
// a small ragged hole worn through cloth
const hole = (f, x, y, r, c = '#8c8468') => { const q = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + rnd(f, -0.2, 0.2), k = r * rnd(f, 0.55, 1.15); return [x + Math.cos(a) * k * 0.8, y + Math.sin(a) * k * 1.2, i % 2]; }); f.flat(q, '#100d0b', { stroke: INK, sw: 1.3 }); for (let i = 0; i < 3; i++) { const p = q[(i * 3 + 1) % 9]; f.line([p, add(lerp(p, [x, y], 0.5), [0, 2]), add(lerp(p, [x, y], 0.7), [rnd(f, -1, 1), 5])], 1, c); } };
// cropped or matted hair on a skull: c the hair's outline in the head's frame hF, flow(p): the way it lies there (canvas direction). Its edge is a row of
// uneven tufts, never locks set side by side
function crop(f, hF, c, hr, len, flow, o = {}) {
  const P = B.walk(hF(c).concat([hF([c[0]])[0]]), o.st || 7), out = []; P.slice(0, -1).forEach((p, i) => { const d = norm(flow(p)), n = [-d[1], d[0]], s = i % 2 ? 1 : 0; out.push(s ? [...add(p, add(mul(d, len * rnd(f, 0.45, 1.25)), mul(n, rnd(f, -2, 2)))), 1] : add(p, mul(d, len * rnd(f, -0.1, 0.25)))); });
  form(f, out, { fill: hr.c, shadow: hr.d, light: hr.l, shade: 0.22, maxShade: 8, inkW: 1.6, inkHeavy: 3.2, hatch: false, k: 0.7 }, () => { const b = E.bbox(out); if (o.dark) f.flat(o.dark, hr.dd, { op: 0.5 }); const n = o.n ?? Math.round((b[2] - b[0]) * (b[3] - b[1]) / 42); for (let i = 0; i < n; i++) { const p = [rnd(f, b[0], b[2]), rnd(f, b[1], b[3])], d = norm(flow(p)), m = [-d[1], d[0]], l = len * rnd(f, 0.8, 1.7), w = rnd(f, -2.4, 2.4); f.stroke([p, add(p, add(mul(d, l * 0.5), mul(m, w))), add(p, mul(d, l))], rnd(f, 1.8, 3.4), i % 3 ? hr.dd : hr.l, { op: i % 3 ? 0.7 : 0.6 }); } });
}
// a CLOSED hand on a bar, the back of it to us: the fingers go over the bar and turn away in their own shade. ax the bar's angle, ts +1/-1: which end of
// it the thumb lies toward, s the hand's size as in F3.fist
const grasp = (f, C, ax, W, s, p, o = {}) => { const d = norm(sub(C, W)); W3.fadeIn(f, add(W, mul(d, -s * 0.04)), add(W, mul(d, s * 0.26)), () => F2.grip(f, C, ax + ((o.ts ?? 1) > 0 ? 0 : Math.PI), W, s * (o.k ?? 0.8), F3.flesh(f, p, { inkW: 1.6, maxShade: s * 0.1 }), { back: true, tone: p, wrist: o.wrist ?? s * 0.3 })); };
// a dried stain in cloth: c middle, r reach; soaked to a ragged edge that dried darkest, patchy inside, with satellites
function stainOn(f, c, rx, ry, col = '#6b3e2a', o = {}) {
  const n = 26, a0 = f.r() * 6, q = k => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, w = 0.78 + 0.16 * Math.sin(a * 3 + a0) + 0.12 * Math.sin(a * 7 + a0 * 2) + rnd(f, -0.09, 0.09); return [c[0] + Math.cos(a) * rx * w * k, c[1] + Math.sin(a) * ry * w * k]; }), e = q(1);
  f.flat(e, col, { op: o.op ?? 0.42 }); for (let i = 0; i < n; i += 3) if (f.r() < 0.75) f.stroke([e[i], e[(i + 1) % n], e[(i + 2) % n], e[(i + 3) % n]], rnd(f, 1.6, 3), mix(col, '#1a0f0c', 0.45), { op: 0.6 });
  const big = Math.max(1, Math.sqrt(rx * ry) / 34); for (let i = 0; i < Math.min(34, rx * ry / 26); i++) { const a = f.r() * 6.283, r = Math.sqrt(f.r()) * 0.8, z = [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r]; f.flat(wob(f, ell(z, rnd(f, 2, 6) * big * 1.3, rnd(f, 1.4, 4) * big, rnd(f, -0.4, 0.4), 7), 2 * big), i % 3 ? mix(col, '#1a0f0c', 0.4) : col, { op: 0.42 / Math.sqrt(big) }); }
  for (let i = 0; i < 12; i++) { const a = f.r() * 6.283, r = rnd(f, 1.05, 1.6); f.flat(ell([c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r], rnd(f, 0.9, 2.8), rnd(f, 0.8, 2), a, 6), col, { op: 0.6 }); }
}
// loose threads at a torn edge
const threads = (f, L, col = '#a39a7e') => { for (const [x, y, l] of L) f.line([[x, y], [x + rnd(f, -3, 3), y + l * 0.5], [x + rnd(f, -4, 4), y + l]], 1.2, col, { op: 0.9 }); };
module.exports = Object.assign({}, B, { mould, stainOn, grasp, crop, toadstool, flesh, hole, hem, threads, M, fig, fo, wob, mud, blister, bracket, moss, caps, eelDry, eel, leech, caked, bites, band, cord, knot, patch, rot_ });
