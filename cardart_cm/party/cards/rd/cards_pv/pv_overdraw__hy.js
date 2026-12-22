'use strict';
// Overdraw (pv-b1, 2026-12-22). The butts by day, a round straw target at the end of the strip. Close at the left he has the crossbow up at his shoulder and hauls the string by hand far past its nut, back under his chin -> the lath is bent round beyond what it can bear -> its upper limb is breaking at the bend, white splinters standing out of it and flying.
// The bow is at shoulder height. Anchor: the breaking limb. Layers: field, butts -> him -> bow, bolt, string -> fists -> splinters.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), B3 = require('../parts_bw3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_overdraw', { land: [640, 220] }), lit = '#fff4d0'; Z.butts(C);
  const b = [196, 350], u = [0.997, -0.08], F0 = (x, y) => [b[0] + u[0] * x - u[1] * y, b[1] + u[1] * x + u[0] * y], h = 176, R = Z.him(C, { torso: -4, head: 6 }, { at: [140, 604], scale: 1.32 }, { n: F0(h - 12, 6), f: F0(258, -4) }, { lit }); R.put();
  Z.overBow(C, b, u, 520, 236, 176, h);
  for (const [x, y, a, l] of [[640, 70, -60, 54], [700, 120, -20, 44], [560, 44, -110, 38], [730, 200, 10, 34], [600, 30, -80, 28], [760, 70, -40, 30]]) B3.splinter(C, [x, y], a, l, 12, x);
  R.over(['hand_f']); R.over(['hand_n']);
  return C.svg();
};
