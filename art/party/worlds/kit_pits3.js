// The Sulphur Pits, the second half of the cast (2026-12-23): hide, hair and gear shared by brimstone_toad.js, pit_crawler.js, mounted_overseer.js,
// powder_mill.js and the rest. On top of kit_pits2.js. Sizes are in canvas units, s scales the pen for the big figures.
//   hideKit(f, H, s)   wart / warts / grain / crease drawn in one hide's colours
//   form(f, pts, C, o, inside)   a shape in the cel hand: fill, planes drawn inside its outline, ink heavy on the dark side
//   lantern / coin / key bits are in the figures themselves
'use strict';
const N = require('./kit_pits2');
const { G, F3, E, INK, T, HOT, SUL, clipDraw, add, sub, mul, lerp, rot, mix, ell, norm, smooth } = N;
const R = (f, a, b) => a + (b - a) * f.r();
function form(f, pts, C, o = {}, inside) {
  const s = o.s || 1, d = f.part(pts, Object.assign({ fill: C.c, shadow: C.d, light: C.l, shade: 0.26, maxShade: 20 * s, tex: T(f, o.tex || 'mottle'), texOp: 0.28, inkW: 1.6 * s, inkHeavy: 3.6 * s, hi: 0 }, o.look || {}));
  if (inside) clipDraw(f, d, () => inside((p, c, op) => f.flat(p, c, { op })));
  return d;
}
function hideKit(f, H, s = 1) {
  const FL = (p, c, op) => f.flat(p, c, { op }), lt = o => mix(H.l, '#f0e4b8', o);
  const wart = (x, y, r, c = H) => { const a = R(f, -0.3, 0.3), X = (u, v) => add([x, y], rot([u * r, v * r], a)); FL([X(-1.24, 0.1), X(-0.8, 0.86), X(0.2, 1.1), X(1.16, 0.7), X(1.2, 0)], c.dd, 0.6); f.flat([X(-1, 0.1), X(-0.76, -0.56), X(-0.1, -0.84), X(0.68, -0.66), X(1, 0), X(0.7, 0.6), X(-0.1, 0.78), X(-0.8, 0.6)], c.c, { stroke: INK, sw: Math.max(0.7, r * 0.1) }); FL([X(-0.96, 0.14), X(-0.4, 0.2), X(0.3, 0.38), X(0.94, 0.2), X(0.6, 0.62), X(-0.1, 0.76), X(-0.76, 0.6)], c.d, 0.85); FL([X(-0.2, -0.6), X(0.44, -0.62), X(0.74, -0.2), X(0.2, -0.08), X(-0.26, -0.24)], c.l, 0.85); if (r > 5 * s) f.line([X(0.16, -0.6), X(0.56, -0.4)], 1 * s, lt(0.6), { op: 0.9 }); };
  const warts = (region, d, r0, r1, keep) => { for (const p of G.strew(f, region, d, q => q[1], keep)) wart(p[0], p[1], r0 + (r1 - r0) * Math.pow(f.r(), 2)); };
  const grain = (region, d, a, op = 0.42) => { for (const p of G.strew(f, region, d)) { const l = R(f, 2.4, 6) * s, t = a(p) + R(f, -0.45, 0.45), q = f.r(); if (q < 0.7) f.stroke([add(p, rot([-l, -l * 0.16], t)), add(p, rot([0, l * 0.22], t)), add(p, rot([l, -l * 0.1], t))], 1.3 * s, q < 0.5 ? H.dd : H.l, { op: q < 0.5 ? op : op * 0.8 }); else f.flat(ell(p, R(f, 1, 2.2) * s, R(f, 0.8, 1.6) * s, t, 6), q < 0.86 ? H.dd : H.l, { op: op * 1.1 }); } };
  const crease = (l, w = 4 * s, op = 0.75) => { f.stroke(l, w, H.dd, { op }); f.stroke(l.map(q => add(q, [w * 0.5, w * 1.1])), w * 0.6, H.l, { op: 0.4 }); };
  return { FL, wart, warts, grain, crease };
}
// a TUFT of crystal that has come up through the hide: roots close together in a split, the hide's torn lip drawn over their feet. a: the way it grows
function tuft(f, x, y, a, s, n, H, o = {}) {
  const X = (u, v, k) => [...add([x, y], rot([u * s, v * s], a)), k], q = l => l.map(z => z.slice(0, 2)), pen = o.pen || 1;
  if (!o.bare) { f.flat(q([X(0.14, -0.46), X(-0.06, -0.5), X(-0.24, -0.26), X(-0.28, 0.06), X(-0.2, 0.36), X(0.0, 0.52), X(0.16, 0.4), X(0.12, 0)]), H.dd, { op: 0.9 }); f.flat(q([X(0.12, -0.3), X(-0.04, -0.3), X(-0.1, 0), X(-0.02, 0.3), X(0.12, 0.3)]), HOT.deep, { op: 0.9 }); }
  const L = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, r = X(R(f, -0.08, 0.02), u * 0.3); L.push([r[0], r[1], a + u * 0.72 + R(f, -0.12, 0.12), s * (1.06 - 0.5 * u * u) * R(f, 0.72, 1.14), s * R(f, 0.2, 0.32)]); }
  L.sort((p, r) => r[3] - p[3]); N.sulphur(f, L, { ink: 1.2 * pen });
  if (!o.bare) { const lip = [X(0.12, -0.5), X(-0.02, -0.36, 1), X(0.03, -0.2), X(-0.05, -0.08, 1), X(0.04, 0.06), X(-0.03, 0.2, 1), X(0.03, 0.34), X(0.1, 0.5), X(-0.08, 0.6), X(-0.26, 0.36), X(-0.34, 0.02), X(-0.28, -0.34), X(-0.1, -0.58)]; f.flat(lip, mix(H.c, H.l, 0.25)); f.flat(q([X(-0.16, -0.5), X(-0.2, -0.2), X(-0.2, 0.2), X(-0.1, 0.5), X(-0.26, 0.36), X(-0.34, 0.02), X(-0.28, -0.34)]), H.d, { op: 0.7 }); f.line(lip.slice(0, 8), 1.4 * pen, INK); f.stroke(q([X(-0.1, -0.56), X(-0.28, -0.32), X(-0.33, 0.02), X(-0.26, 0.36), X(-0.08, 0.58)]), 2 * pen, H.dd, { op: 0.9 }); }
  N.grit(f, X(-0.1, 0), s * 0.34, 3);
}
// a wool STOCKING from under the knee K to the ankle A, toes to +x: calf behind, shin in front, creased at the ankle. t0: where it starts; draws into the current bone
function hose(f, K, A, wk, wc, wa, c, o = {}) {
  const v = norm(sub(A, K)), n = [v[1], -v[0]], t0 = o.t0 ?? 0.05, X = (t, b) => add(lerp(K, A, t), mul(n, b)), k = wc / 34;
  N.cloth(f, [X(t0, -wk / 2), X(t0, wk / 2), X(0.22, wc * 0.44), X(0.5, wc * 0.4), X(0.8, wa * 0.52), X(1.06, wa * 0.56), X(1.08, -wa * 0.56), X(0.86, -wa * 0.5), X(0.62, -wc * 0.46), X(0.36, -wc * 0.62), X(0.16, -wc * 0.56)], c, { look: { maxShade: 9 * k, inkHeavy: 3.4 * (o.pen || 1), inkW: 1.6 * (o.pen || 1), tex: T(f, o.tex || 'weave') } }, h => { h.dark([X(t0, -wc), X(t0, -wc * 0.2), X(0.4, -wc * 0.22), X(0.7, -wa * 0.1), X(1.1, -wa * 0.1), X(1.1, -wc), X(0.5, -wc)], 0.4); h.lit([X(0.12, wc * 0.1), X(0.2, wc * 0.36), X(0.5, wc * 0.3), X(0.78, wa * 0.36), X(0.6, wc * 0.08)], 0.36); for (const t of [0.86, 0.95]) h.F([X(t, wa * 0.6), X(t + 0.03, 0), X(t - 0.01, -wa * 0.6)], 5 * k, { grow: 0 }); h.F([X(t0 + 0.02, -wc * 0.5), X(0.3, -wc * 0.1), X(0.6, wc * 0.05)], 5 * k, { op: 0.6 }); if (o.after) o.after(h, X); });
}
module.exports = Object.assign({}, N, { N, R, form, hideKit, tuft, hose, R });
