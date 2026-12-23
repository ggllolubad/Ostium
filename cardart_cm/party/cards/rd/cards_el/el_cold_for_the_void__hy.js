'use strict';
// Ice Phial (repair 2026-12-22; foe, phial and ice redrawn by EG 2026-12-23; EK, 23 Dec: the phial twice the size, his arm flung out). A cave in blue ice: from a ledge he has flung a phial down -> it has smashed on the breast of a foe the void has eaten full of holes, its freezing water flying -> the cold goes in at every hole,
// and out of every hole ice shoots. The foe is thrown back, its arms wide, its axe still in its fist.
// Anchor: the holes on the cloak; each cluster of ice is rooted in its own hole. Layers: cave, ledge -> him -> foe, solid -> holes -> ice -> the broken phial.
const X = require('../parts_el19'), { K, A, PV, M, E4, E9, hy, f, foe10, him7 } = X;
module.exports = (course = 'frost') => {
  const C = hy.card('el_cold_for_the_void', { land: [660, 330], course }); X.cave13(C, {});
  const ft = [186, 297], sc = 0.47, R = him7(C, null, [], { torso: 20, head: -4 }, { p: ft, k: sc, course, hipY: 272, legs: { n: -84, f: 70 }, lit: { rim: '#c8ecfa' } }, (at, s) => ({ n: { to: [at[0] + 290 * s, at[1] - 190 * s], open: true, spread: 0.9, curl: 0.05, wrist: -14, bend: 1, len: 1.24, hand: 33 }, f: { to: [at[0] - 60 * s, at[1] - 40 * s], bend: 1 } })); R.shadow(ft[0], ft[1], 130); R.draw(); R.eye(); R.veins('n');
  PV.halo(C, [690, 330], 330, 0.5, '#d8f4ff');
  const p = [716, 596], k = 1.0; X.contact(C, p, k); const F = foe10(C, null, [], { p, k, hd: 0.66, L: [440, 220], lit: '#c8ecfa', glow: 0.3, face: -1, head: 18, seed: 5, bend: [-8, -2, 8, 30, 44], dy: [0, 0, 2, 8, 14], eyes: 'wide', near: { sh: [2, -232], el: [-86, -176], wr: [-156, -222], hand: 'open' }, back: { arm: [[72, -230], [142, -236], [186, -318]], axe: [-66, 90, 64, -1, 58] } }), at = (x, y) => F.at(x, y);
  const h = at(18.4, 0.05), holes = [[at(20, -0.62), 24, -28], [at(13.4, 0.62), 27, 168], [at(9.4, -0.42), 28, -8], [at(4.2, 0.36), 25, 156]];
  F.solid(() => { for (const [i, [q, z]] of holes.entries()) E9.pit9(C, q, z, { seed: 5 + i, up: 0.6 }); });
  for (const [i, [q, z, a]] of holes.entries()) { const L = z * 3.9, s = Math.cos(a * 0.01745) > 0 ? 1 : -1; for (const [d, l, w, b] of [[-34, 0.56, 0.2, 0.2], [30, 0.62, 0.22, -0.1], [-12, 0.86, 0.25, 0.1], [11, 1.06, 0.27, 0]]) M.chunk(C, [q[0] - s * z * 0.3, q[1] + b * z], a + d + (i * 7 % 9) - 4, L * l, L * w * 0.8, { seed: i * 9 + Math.round(d) }); M.rime(C, [q[0] - s * z * 0.26, q[1]], z * 0.6, z * 0.34, { seed: 11 + i, fr: 0 }); }
  // the phial, broken on its breast, and what was in it
  F.solid(() => X.hit10(C, 'frost', [h[0] + 4, h[1] + 8], 54, { dir: [0.7, 0.6], seed: 6, avoid: F.keep(48) })); E9.splash(C, h, 62, 200, 5); PV.halo(C, [h[0] - 40, h[1] - 40], 84, 0.5, '#e8fbff'); X.phial13(C, [h[0] - 24, h[1] - 12], 62, -143, { seed: 6, tint: '#c8ecfc' }); F.eyes();
  PV.arcStreak(C, PV.curve([[R.wr_n[0] + 20, R.wr_n[1]], [400, 92], [500, 130], [h[0] - 104, h[1] - 74]], 60).slice(6, 56), 1.5, 8, { col: '#e8faff', op: 0.6 });
  return C.svg();
};
