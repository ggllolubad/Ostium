'use strict';
// Barbed Haft (helper D, 2026-12-22). His work table by candlelight, looked down on. He has wound his own mace in barbed iron, from the flanges down to where the hand goes, and it was not made to be held kindly -> he has closed his fist on it all the same: the lowest barbs have gone through the glove, blood runs along the iron and drops on the boards.
// Anchor: the lowest turns against the fist. Layers: table, things on it -> candle -> mace -> barbed winding -> fist, arm -> cuts, blood.
const K = require('../r2kit'), LM = require('../parts_lvm'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw8'), B4 = require('../parts_bw4'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_barbed_haft', { land: [520, 330] }); Z.workTable(C, {});
  const head = [872, 186], a = -20, k = 1.5; F3.maceShade(C, head, a, k, 892); const Q = Z.flangedMace(C, head, a, k, { haft: 892, lit: '#ffdca0' }); F3.buttCap(C, Q, 892 / k);
  const wire = Z.barbWind(C, Q, -392, -82, { n: 7, lit: '#ffe4b4', wet: 2 });
  const g = Q(-436, 0), R = W.him(C, { torso: 0 }, { at: [-398, 777], scale: 2.5, lit: { dx: 7, dy: -5, rim: '#ffd090' } }, { n: { to: g, len: 1.5, bend: 1, grip: a } });
  F3.bloodPool(C, [g[0] + 30, g[1] + 96]); R.top('n', ['upper', 'fore', 'hand'], true);
  void wire; LM.fingerSeep(C, [[[257, 440], [260, 452], [262, 466], 30], [[273, 434], [277, 448], [280, 463], 40], [[290, 428], [294, 444], [299, 459], 24], [[306, 423], [312, 436], [317, 449], 0]]);
  return C.svg();
};
