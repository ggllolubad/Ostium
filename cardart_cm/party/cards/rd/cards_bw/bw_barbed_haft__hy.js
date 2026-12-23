'use strict';
// Barbed Haft (helper D, 2026-12-22). His work table by candlelight, looked down on. He has wound his own mace in barbed iron, from the flanges down to where the hand goes, and it was not made to be held kindly -> he has closed his fist on it all the same: the lowest barbs have gone through the glove, blood runs along the iron and drops on the boards.
// Anchor: the lowest turns against the fist. Layers: table, things on it -> candle -> mace -> barbed winding -> fist, arm -> cuts, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw8'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_barbed_haft', { land: [520, 330] }); Z.workTable(C, {});
  const head = [842, 196], a = -20, k = 1.5, Q = Z.flangedMace(C, head, a, k, { haft: 760, lit: '#ffdca0' });
  const wire = Z.barbWind(C, Q, -392, -82, { n: 7, lit: '#ffe4b4', wet: 2 });
  const g = Q(-436, 0), R = W.him(C, { torso: 0 }, { at: [-368, 647], scale: 2.5, lit: { dx: 7, dy: -5, rim: '#ffd090' } }, { n: { to: g, len: 1.5, bend: 1, grip: a } });
  R.top('n', ['upper', 'fore', 'hand'], true);
  Z.cutGlove(C, R, g, a, wire);
  return C.svg();
};
