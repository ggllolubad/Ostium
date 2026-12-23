'use strict';
// Barbed Pavise (helper D, 2026-12-22, third version). A siege line in snow, close on the outside of his great standing shield, painted linen over boards, iron bands -> he has set it with iron barbs, and the night has drawn each one out into a long spike of ice, all standing the same way -> a foe put its hand to it to pull it down: the longest spike has gone clean through the palm ->
// it throws itself back, hood tipped, its other arm flung out with the blade, and the hand stays where it is. Anchor: the spike in the palm. Layers: siege line -> pavise, barbs -> foe, far arm -> the long spike -> its near arm and hand -> the spike's point again, blood down the wrist.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hoarfrost_barbs', { land: [560, 300], course: 'frost' }), L = [420, 130], lit = '#e4ecec'; Z.siegeSnow(C, {});
  const P = Z.pavise(C, { x0: 40, x1: 536, y0: 52, y1: 700 }), an = y => 7 + (y - 0.3) * 22;
  // every barb points the same way: straight out of the boards, toward where we stand, right of the shield and a little above it
  const barb = (x, y, k = 1) => Z.iceBarb(C, P(x, y), an(y), 40 * k, 13, { seed: Math.round(x * 50 + y * 90 + 60), ice: 66 * k });
  for (const [x, y] of [[-0.78, 0.13], [-0.08, 0.14], [0.56, 0.13], [-0.76, 0.42], [-0.06, 0.43], [-0.74, 0.62], [-0.04, 0.61], [0.58, 0.62], [-0.72, 0.8], [-0.02, 0.8], [0.6, 0.8]]) barb(x, y);
  const M = Y.foe(C, [[820, 800], [848, 670], [892, 552], [944, 454], [966, 402]], 1.16, -1, { L, lit, eyes: 'wide', seed: 6, head: -14, rimW: 4 });
  M.sword([986, 476], [1078, 420], [1080, 282], -84, 210, 11);
  const y0 = 0.36, a0 = an(y0), b0 = P(0.5, y0), long = () => Z.iceBarb(C, b0, a0, 74, 17, { seed: 21, ice: 236 }), S = long(), u = Z.dir(a0), at = l => [b0[0] + u[0] * l, b0[1] + u[1] * l], pm = at(196), wr = [pm[0] + 26, pm[1] + 44];
  M.arm([908, 500], [790, 540], wr, 'open');
  C.raw(`<path d="${smooth([[pm[0] - 12, pm[1] - 11], [pm[0] - 2, pm[1] - 17], [pm[0] + 9, pm[1] - 12], [pm[0] + 13, pm[1] - 1], [pm[0] + 11, pm[1] + 11], [pm[0] + 2, pm[1] + 17], [pm[0] - 9, pm[1] + 13], [pm[0] - 14, pm[1] + 1]], true, 0.9)}" fill="#7c100c" stroke="#e0483c" stroke-width="2.6"/>`);
  Z.clip(C, Z.PL([[pm[0], pm[1] - 60], [1120, pm[1] - 60], [1120, pm[1] + 90], [pm[0] - 2, pm[1] + 90]]), long); { const n = Z.dir(a0 + 90), q = (l, w) => [at(l)[0] + n[0] * w, at(l)[1] + n[1] * w]; C.raw(`<path d="${Z.PL([q(200, -8), q(236, -7), q(228, -2), q(262, -2), q(240, 2), q(252, 5), q(200, 9)])}" fill="#b41c14" opacity="0.95"/>`); require('../parts_mx').redDrop(C, [at(238)[0], at(238)[1] + 24], 4); }
  // the blood starts at the wound, one run that forks and lies on wrist and sleeve and thins out; what reaches the arm's under edge falls off it in separate drops
  { const e = [790, 540], w = [e[0] - wr[0], e[1] - wr[1]], l = Math.hypot(...w), v = [w[0] / l, w[1] / l], m = [-v[1], v[0]], T = (x, y) => [wr[0] + v[0] * x + m[0] * y, wr[1] + v[1] * x + m[1] * y], MX = require('../parts_mx');
    MX.skinRun(C, [T(-20, 5), T(-6, 3), T(12, -3), T(27, -4)], 4.6, 5); MX.skinRun(C, [[pm[0], pm[1] + 11], T(-20, 5), T(2, 9), T(26, 9), T(50, 15)], 8.6, 3);
    for (const [q, z] of [[T(20, 25), 4], [[T(20, 25)[0] - 1, T(20, 25)[1] + 44], 4.6], [[T(20, 25)[0] + 2, T(20, 25)[1] + 104], 3.8]]) MX.redDrop(C, q, z); }
  PV.snowFall(C, 34, 4);
  return C.svg();
};
