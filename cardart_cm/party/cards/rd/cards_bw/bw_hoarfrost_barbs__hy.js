'use strict';
// Barbed Pavise (helper D, 2026-12-22, second version). A siege line in snow, close on the outside of his great standing shield, painted linen over boards, iron bands -> he has set it with iron barbs, and the night has drawn each one out into a long spike of ice, all standing straight out at us -> a foe came to pull it down and ran its arm on to it: two spikes are through the sleeve,
// it wrenches back, the cloth drags out in long folds and will not come. Anchor: the two spikes in the sleeve. Layers: siege line -> pavise, barbs -> foe -> its arm -> the dragged sleeve -> the two points through it, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_hoarfrost_barbs', { land: [560, 300], course: 'frost' }), L = [420, 130], lit = '#e4ecec'; Z.siegeSnow(C, {});
  const P = Z.pavise(C, { x0: 40, x1: 536, y0: 52, y1: 700 }), an = y => 7 + (y - 0.3) * 22;
  // every barb points the same way: straight out of the boards, toward where we stand, right of the shield and a little above it
  const barb = (x, y, k = 1) => Z.iceBarb(C, P(x, y), an(y), 40 * k, 13, { seed: Math.round(x * 50 + y * 90 + 60), ice: 66 * k });
  for (const [x, y] of [[-0.78, 0.13], [-0.08, 0.14], [0.56, 0.12], [-0.76, 0.42], [-0.06, 0.43], [-0.74, 0.62], [-0.04, 0.61], [0.6, 0.74], [-0.72, 0.8], [-0.02, 0.8]]) barb(x, y);
  const b1 = P(0.52, 0.27), b2 = P(0.56, 0.5), pt = (b, y, l) => { const u = Z.dir(an(y)); return [b[0] + u[0] * l, b[1] + u[1] * l]; };
  const M = Y.foe(C, [[1022, 780], [1026, 650], [1026, 520], [1004, 400], [984, 334]], 1.2, -1, { L, lit, eyes: 'wide', seed: 6, head: -16, rimW: 4 });
  const el = [800, 520], wr = [742, 330]; M.arm([960, 440], el, wr, 'open');
  barb(0.52, 0.27, 1.5); barb(0.56, 0.5, 1.5);
  Z.snagCloth(C, M, [736, 392], [782, 560], [pt(b1, 0.27, 104), pt(b2, 0.5, 104)], { into: [806, 480], lw: 4.4, sag: 0.4 });
  for (const [b, y] of [[b1, 0.27], [b2, 0.5]]) { const p = pt(b, y, 112), t = pt(b, y, 168), n = Z.dir(an(y) + 90), q = (e, w) => [e[0] + n[0] * w, e[1] + n[1] * w]; C.raw(`<path d="${smooth([q(p, -20), [p[0] + 12, p[1] - 12], q(pt(b, y, 126), 0), [p[0] + 10, p[1] + 14], q(p, 20), [p[0] - 10, p[1]]], true, 0.4)}" fill="#050304" stroke="${M.rim}" stroke-width="3.4"/>`); C.raw(`<path d="${Z.PL([q(p, -9), t, q(p, 9)])}" fill="#c4ecfc" stroke="#0e3450" stroke-width="4" stroke-linejoin="round"/><path d="${Z.PL([q(pt(b, y, 134), -6), t, q(pt(b, y, 128), 6.4), pt(b, y, 138)])}" fill="#b41c14"/>`); PV.bleed(C, [pt(b, y, 132)[0], pt(b, y, 132)[1] + 6], 60, 6, Math.round(y * 9)); PV.bead(C, [t[0] - 2, t[1] + 12], 5, [0, 1]); for (const [x, z, k] of [[-14, 24, 26], [4, 26, 34], [16, 20, 20]]) Z.line(C, [[p[0] + x, p[1] + z], [p[0] + x - 3, p[1] + z + k * 0.6], [p[0] + x + 3, p[1] + z + k]], 3.4, M.rim, 0.6); }
  M.sword([1050, 440], [1104, 540], [1090, 430], -72, 200, 11);
  PV.snowFall(C, 34, 4);
  return C.svg();
};
