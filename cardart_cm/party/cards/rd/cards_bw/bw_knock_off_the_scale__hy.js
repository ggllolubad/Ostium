'use strict';
// Knock Off the Scale (batch bw-b2, 2026-12-22, second go). A smith's workshop by a low fire. The weld he had run along his own vambrace has gone cold under a skin of grey forge scale -> he has laid that forearm on the anvil and struck it with the hammer in his other hand -> the scale springs off the seam in thin bent flakes, dull red underneath, and the bare bead shines where it was; the floor round the anvil is littered with it.
// Drawn facing right, then flipped. Anchor: the bare bead on the arm. Layers: shop -> anvil, flakes on the floor -> him -> arm again, seam, scale still on it -> hammer, fist -> flakes in the air.
const K = require('../r2kit'), V = require('../parts_lvb'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_knock_off_the_scale', { land: [620, 320] }), r = PV.rng11(8); B4.weldShop(C);
  C.raw('<ellipse cx="620" cy="594" rx="180" ry="14" fill="#000" opacity="0.55" filter="url(#soft)"/>'); W.anvil(C, [610, 600], 1.55, 1, { lit: '#ffc890' });
  for (let i = 0; i < 22; i++) { const x = 440 + r() * 420, y = 556 + r() * 48; if (Math.abs(x - 610) < 100 && y < 598) continue; B4.forgeScale(C, [x, y], 10 + r() * 11, (r() - 0.5) * 40, { c: 0.5 + r() * 0.4, seed: i, w: 3 }); }
  const fh = [690, 196], R = W.him(C, { torso: 30, head: -2 }, { at: [310, 356], scale: 0.94, feet: { n: [226, 556], f: [406, 554] }, lit: { dx: -7, dy: 5, rim: '#ffc890' } }, { n: { to: [644, 318], len: 1.8, bend: 1, thick: 1.25 }, f: { to: fh, len: 1.9, bend: -1, grip: -60 } });
  R.shadow(606); V.calm(C, () => R.draw());
  // his forearm in plate, solid; the seam along it, scale still on both its ends
  const e = R.el_n, w = R.wr_n, P = B4.vambrace(C, e, w, 32, 24); V.still(C, () => R.top('n', ['hand'], true)); const a = Math.atan2(w[1] - e[1], w[0] - e[0]) * 57.3;
  B4.weldSeam(C, [P(0.06, 6), P(0.4, 4), P(0.8, 5)], 10); for (const [t, o, k, d, c] of [[0.08, 4, 25, 0, 0.3], [0.84, -4, 20, 22, 0.7]]) B4.forgeScale(C, P(t, o), k, a + d, { c, seed: Math.round(t * 50) });
  V.hammer(C, fh, -60, 124, 36, { W: 50, H: 30, hw: 10 }); V.still(C, () => R.top('f', ['hand'], true));
  const h = P(0.6, 0); for (const [dx, dy, k, an, c] of [[10, -52, 30, -30, 0.9], [104, -40, 32, 28, 1], [166, 18, 28, 58, 1], [152, -78, 23, -20, 0.5], [214, -44, 20, 40, 0.6], [222, 78, 19, 20, 0.5], [-44, -50, 20, -58, 0.6]]) B4.forgeScale(C, [h[0] + dx, h[1] + dy], k, an, { c, seed: dx + 200 });
  for (let i = 0; i < 26; i++) { const z = (-165 + r() * 150) * Math.PI / 180, m = 30 + r() * 120, q = [h[0] + Math.cos(z) * m, h[1] + Math.sin(z) * m]; C.raw(`<path d="M${q.map(f)}l${f(3 + r() * 6)},${f(-2 + r() * 5)}" stroke="${r() < 0.6 ? '#2c2e32' : '#b0482c'}" stroke-width="${f(2 + r() * 3)}" stroke-linecap="round"/>`); }
  PV.flipCard(C); return C.svg();
};
