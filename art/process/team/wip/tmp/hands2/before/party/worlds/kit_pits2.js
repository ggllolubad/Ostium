// The Sulphur Pits at the newest standard (2026-12-23, art/process/GRADING.md): what fire and brimstone do to people and gear.
// Built facing right, light from the upper right before the flip. On top of the brethren's kit (faces, hands, cloth) and the
// foundry's (burning crust, chains, metal):
//   sear()     skin burnt black where the hot thing touched it: plates of char with fire in the gaps, hottest along `line`
//   sulphur()  crystals that have grown out of a seam or a wet place: leaning blades with a lit face and a dark one, dust at the root
//   ore()      a heap of brimstone lumps, big ones below, some still alight
//   blister()  a dome of skin with a hard light on it. Never a ring round a dark middle: that is an eye
//   torn()     a ragged hem's points, for cloth outlines
'use strict';
const Q = require('./kit_brethren');
const G = require('./kit_forge2');
const { K, E, B, INK, T, T2, KK, V2, cloth, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, Fig, smooth, norm } = E;
const { F2, F3, HOT, pal } = G;
const SUL = { c: '#b8962c', d: '#6e5418', dd: '#33260c', l: '#e2c762', h: '#f8ecb0' };
const CHAR = { c: '#3a2c28', d: '#211816', dd: '#100a0a', l: '#7a6054', h: '#b49a88' };
const ROCK = { c: '#6a5a34', d: '#3a3020', dd: '#1a140e', l: '#a8915a', h: '#e4d08c' };
// miner's skin: soot rubbed into it, sallow where it shows
const SKIN = { skin: '#b9977c', shade: '#664a42', warm: '#a25c46', cool: '#463c48', light: '#e0c2a0', lip: '#824c42' };
const flesh = (o = {}) => pal('#b9977c', Object.assign({ d: '#664a42', dd: '#2f2024', l: '#e0c2a0' }, o));
const fig = (seed, o = {}) => new Fig(K.foeBase(seed, Object.assign({ shadowTint: '#1e1812', mud: '#241c12', grimeY: null }, o)));

function sear(f, region, line, o = {}) {
  const r = o.reach || 26, k = o.hot ?? 1;
  G.crust(f, region, Object.assign({ size: o.size || 11, col: CHAR, gap: 1.2, gapHot: (o.size || 11) * 0.3, thin: 0.34, ink: 0.8, edge: false, heat: p => k * Math.max(0, 1 - G.dline(p, line) / r) }, o));
}
// list: [x, y, angle, length, width]
function sulphur(f, list, o = {}) {
  const c = o.col || SUL;
  for (const [x, y, a, l, w0] of list) { const w = (w0 || l * 0.3) / 2, X = (u, v) => add([x, y], rot([u, v], a)), up = rot([0, -1], a), s = up[0] * f.L[0] + up[1] * f.L[1] > 0 ? -1 : 1, tip = X(l, w * 0.2 * s), b1 = X(l * 0.72, s * w), b2 = X(l * 0.82, -s * w * 0.8), r1 = X(-2, s * w * 0.8), r2 = X(-2, -s * w * 0.9), m = X(l * 0.78, s * w * 0.1), m0 = X(-1, s * w * 0.05);
    f.flat([r1, b1, tip, b2, r2].map(q => [...q, 1]), c.c, { stroke: INK, sw: o.ink ?? 1.3 }); f.flat([m0, m, b2, r2].map(q => [...q, 1]), c.d, { op: 0.85 }); f.flat([b1, tip, m].map(q => [...q, 1]), c.h, { op: 0.9 }); f.flat([lerp(r1, b1, 0.35), b1, m, lerp(m0, m, 0.5)].map(q => [...q, 1]), c.l, { op: 0.75 }); f.line([m0, m, tip], 0.8, c.dd, { op: 0.6, straight: true }); }
}
// a growth of them round p: tallest at the middle, leaning out; a: which way the growth faces
function druse(f, p, a, s, n = 5, o = {}) {
  const L = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, q = add(p, rot([(f.r() - 0.5) * s * 0.2, u * s * 0.62], a)); L.push([...q, a + u * 0.75 + (f.r() - 0.5) * 0.3, s * (1 - 0.5 * u * u) * (0.65 + f.r() * 0.5), s * (0.22 + f.r() * 0.14)]); }
  L.sort((x, y) => y[3] - x[3]); sulphur(f, L, o); grit(f, p, s * 0.7, Math.round(n * 1.5), o);
}
const grit = (f, p, r, n, o = {}) => G.blobs(f, Array.from({ length: n }, () => [p[0] + (f.r() - 0.5) * r * 2, p[1] + (f.r() - 0.5) * r * (o.flat ?? 1.2), 1.2 + f.r() * 2.4]), { col: o.col || SUL });
// lumps of ore: list [x, y, r, hot 0..1, kind 0 rock 1 brimstone]; drawn in the order given
function lump(f, x, y, r, h = 0, c = ROCK) {
  const n = 7, a0 = f.r() * 6, q = Array.from({ length: n }, (_, i) => { const a = a0 + (i + (f.r() - 0.5) * 0.6) / n * Math.PI * 2, k = r * (0.8 + f.r() * 0.42); return [x + Math.cos(a) * k * 1.12, y + Math.sin(a) * k * 0.92, 1]; }), L = f.L, U = (u, v) => [x + u * r, y + v * r], sx = L[0] > 0 ? 1 : -1;
  f.flat(q, c.c, { stroke: INK, sw: Math.max(1.2, r * 0.13) }); clipDraw(f, 'M' + q.map(p => p.slice(0, 2).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', () => {
    f.flat([U(-sx * 1.4, -0.7), U(-sx * 0.2, -0.3), U(sx * 0.1, 0.34), U(sx * 1.3, 0.62), U(sx * 1.2, 1.5), U(-sx * 1.5, 1.5)].map(p => [...p, 1]), c.d, { op: 0.9 }); f.flat([U(-sx * 1.4, 0.3), U(-sx * 0.3, 0.42), U(sx * 0.4, 0.8), U(sx * 0.6, 1.5), U(-sx * 1.4, 1.5)].map(p => [...p, 1]), c.dd, { op: 0.6 });
    f.flat([U(-sx * 0.2, -0.3), U(sx * 0.3, -0.92), U(sx * 0.9, -0.5), U(sx * 0.62, 0.02), U(sx * 0.1, 0.3)].map(p => [...p, 1]), c.l, { op: 0.85 }); f.line([U(-sx * 0.2, -0.3), U(sx * 0.1, 0.32), U(sx * 0.62, 0.02), U(sx * 0.9, -0.5)], Math.max(0.8, r * 0.06), c.dd, { op: 0.6, straight: true }); if (r > 5) f.line([U(sx * 0.32, -0.84), U(sx * 0.8, -0.5)], Math.max(0.9, r * 0.09), c.h, { op: 0.85, straight: true }); });
  if (h > 0) { const p = U(-sx * 0.7, 0.5), m = U(-0.05, 0.16), z = U(sx * 0.55, 0.5); G.burn(f, [p, m, z], r * 0.17, h); if (r > 9) G.burn(f, [m, U(sx * 0.1, -0.5)], r * 0.12, h * 0.8); }
}
const blister = (f, x, y, r, c = '#c0956a') => { const s = f.L[0] > 0 ? 1 : -1; f.flat(ell([x, y + r * 0.12], r * 1.08, r * 0.96, 0.2, 10), '#2a1812', { op: 0.55 }); f.flat(ell([x, y], r, r * 0.86, 0.2, 11), c); f.flat([[x - r, y + r * 0.05], [x - r * 0.2, y + r * 0.35], [x + r, y + r * 0.3], [x + r * 0.5, y + r * 0.8], [x - r * 0.5, y + r * 0.8]], '#7e4238', { op: 0.6 }); f.line([[x + s * r * 0.05, y - r * 0.56], [x + s * r * 0.5, y - r * 0.32]], Math.max(0.9, r * 0.26), '#fff2cc', { op: 0.9 }); };
const strew = (f, x0, x1, y, n, o = {}) => { for (let i = 0; i < n; i++) lump(f, x0 + f.r() * (x1 - x0), y - f.r() * 3, 2.4 + f.r() * (o.r ?? 4), f.r() < 0.14 ? 0.7 : 0, f.r() < 0.55 ? SUL : ROCK); };
const shadow = (f, x, y, rx, ry = 9) => { for (const [k, op] of [[1, 0.26], [0.8, 0.24]]) f.flat(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [x + Math.cos(a) * rx * k * (0.95 + f.r() * 0.1), y + Math.sin(a) * ry * k * (0.95 + f.r() * 0.1)]; }), '#0c0a0a', { op }); };
// thin ochre smoke off something smouldering: ribbons that bend together, the way one draught takes them, thinning upward
const smoke = (f, p, h, w, n = 2) => { for (let i = 0; i < n; i++) { const x = p[0] + (i - (n - 1) / 2) * w * 1.1, H = h * (0.72 + f.r() * 0.4), y = p[1] + f.r() * 8, W = w * (0.8 + f.r() * 0.5); f.stroke([[x, y], [x + W * 0.45, y - H * 0.28], [x + W * 0.1, y - H * 0.58], [x + W * 0.7, y - H * 0.82], [x + W * 1.2, y - H]], w * (0.5 - i * 0.08), '#8a7450', { op: 0.2, taper: 'end' }); } };
// a flame standing on p, h high; lean: how the draught takes it
const flame = (f, p, h, lean = 0) => { const X = (a, b, c) => [p[0] + (a - b * lean) * h, p[1] + b * h, c]; f.flat([X(-0.2, 0.06), X(-0.24, -0.18), X(-0.1, -0.5), X(0.03, -1, 1), X(0.14, -0.56), X(0.24, -0.2), X(0.18, 0.06), X(0, 0.14)], HOT.mid); f.flat([X(-0.12, 0.05), X(-0.14, -0.18), X(0.02, -0.7, 1), X(0.14, -0.2), X(0.1, 0.06)], HOT.hot); f.flat([X(-0.06, 0.03), X(-0.06, -0.14), X(0.02, -0.42, 1), X(0.08, -0.14), X(0.05, 0.04)], HOT.white); };
// the pit's open iron oil lamp: a boat of a dish, its spout forward, wick alight in the spout, a hanger over it. c: middle of the dish
const pitLamp = (f, c, k, o = {}) => { const X = (x, y, z) => [c[0] + x * k, c[1] + y * k, z], I = G.P.iron; if (o.hook !== false) { const h = [X(-11, -4), X(-13, -16), X(-4, -26), X(0, -36)].map(q => q.slice(0, 2)); f.line(h, 4.6 * k, INK); f.line(h, 2.2 * k, I.c); }
  f.flat([X(-15, -5), X(-6, -8), X(6, -7.4), X(17, -8), X(8, -2), X(-8, -1)], '#120b08'); f.part([X(-16, -5), X(-7, -2.4), X(6, -2.6), X(20, -8, 1), X(22, -5), X(12, 4), X(6, 9), X(-7, 9), X(-14, 3)], { fill: I.c, light: I.l, shadow: I.dd, shade: 0.42, maxShade: 4 * k, inkW: 1.2 * k, inkHeavy: 2.3 * k, cast: false, hatch: false }); f.line([X(-13, -3), X(-6, -1), X(6, -1.2), X(17, -5.4)].map(q => q.slice(0, 2)), 1.1 * k, I.h, { op: 0.75 }); f.line([X(15, -6), X(19, -10)].map(q => q.slice(0, 2)), 2 * k, '#1a100c'); if (o.glow !== false) G.aura(f, X(19, -18), 26 * k, o.glow ?? 0.34); flame(f, X(19, -10).slice(0, 2), (o.h ?? 21) * k, o.lean || 0); };
module.exports = Object.assign({}, Q, { Q, G, F2, F3, HOT, pal, SUL, CHAR, ROCK, SKIN, flesh, fig, sear, sulphur, druse, grit, lump, blister, strew, shadow, smoke, flame, pitLamp, add, sub, mul, lerp, rot, mix, ell, Fig, smooth, norm });
