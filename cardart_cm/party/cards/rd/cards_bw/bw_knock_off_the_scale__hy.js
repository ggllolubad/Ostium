'use strict';
// Knock Off the Scale (batch bw-b2, 2026-12-22, second go). A smith's workshop by a low fire. The weld he had run along his own vambrace has gone cold under a skin of grey forge scale -> he has laid that forearm on the anvil and struck it with the hammer in his other hand -> the scale springs off the seam in thin bent flakes, dull red underneath, and the bare bead shines where it was; the floor round the anvil is littered with it.
// Drawn facing right, then flipped. Anchor: the bare bead on the arm. Layers: shop -> anvil, flakes on the floor -> him -> arm again, seam, scale still on it -> hammer, fist -> flakes in the air.
const K = require('../r2kit'), V = require('../parts_lvb'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_knock_off_the_scale', { land: [620, 320] }), r = PV.rng11(8); B4.weldShop(C);
  C.raw('<ellipse cx="620" cy="594" rx="180" ry="14" fill="#000" opacity="0.55" filter="url(#soft)"/>'); W.anvil(C, [610, 600], 1.55, 1, { lit: '#ffc890' });
  for (let i = 0; i < 22; i++) { const x = 440 + r() * 420, y = 556 + r() * 48; if (Math.abs(x - 610) < 100 && y < 598) continue; V.flake(C, [x, y], 8 + r() * r() * 20, (r() - 0.5) * 30, { seed: i, sq: 0.34 }); }
  const fh = [690, 196], R = W.him(C, { torso: 30, head: -2 }, { at: [310, 356], scale: 0.94, feet: { n: [226, 556], f: [406, 554] }, lit: { dx: -7, dy: 5, rim: '#ffc890' } }, { n: { to: [644, 318], len: 1.8, bend: 1, thick: 1.25 }, f: { to: fh, len: 1.9, bend: -1, grip: -60 } });
  R.shadow(606); V.calm(C, () => R.draw());
  // his forearm in plate, solid, its cuff over the glove; rough dark scale still on the half by the hand, clean steel where the hammer has had it off
  const e = R.el_n, w = R.wr_n, P = (V.still(C, () => R.top('n', ['hand'], true)), B4.vambrace(C, e, w, 32, 24)); const a = Math.atan2(w[1] - e[1], w[0] - e[0]) * 57.3;
  V.scaleCoat(C, P, 0.4, 0.8, 28.5); V.flake(C, P(0.36, -16), 19, a + 24, { seed: 5 }); void a;
  V.hammer(C, fh, -60, 124, 36, { W: 50, H: 30, hw: 10 }); V.still(C, () => R.top('f', ['hand'], true));
  const h = P(0.36, 0); [[-6, -58, 24, -24, 0.55], [48, -48, 34, 16, 0.42], [90, -62, 11, 40, 0.7], [128, -34, 26, -30, 0.5], [238, -132, 17, 12, 0.4], [190, 6, 11, 50, 0.6], [214, -28, 30, 34, 0.4], [236, 62, 14, -14, 0.5], [262, 14, 9, 10, 0.7], [-52, -44, 12, -50, 0.5]].forEach(([dx, dy, k, an, sq], i) => V.flake(C, [h[0] + dx, h[1] + dy], k, an, { seed: i + 11, sq }));
  for (let i = 0; i < 26; i++) { const z = (-165 + r() * 150) * Math.PI / 180, m = 30 + r() * 120, q = [h[0] + Math.cos(z) * m, h[1] + Math.sin(z) * m]; C.raw(`<path d="M${q.map(f)}l${f(3 + r() * 6)},${f(-2 + r() * 5)}" stroke="${r() < 0.6 ? '#2c2e32' : '#b0482c'}" stroke-width="${f(2 + r() * 3)}" stroke-linecap="round"/>`); }
  PV.flipCard(C); return C.svg();
};
