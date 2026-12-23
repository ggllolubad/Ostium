'use strict';
// Arc Cut (helper G, 2026-12-22). A churchyard in night rain. He has cut one wide arc through the air, touching nothing -> all along the way the blade went a sheet of lightning hangs -> it leaps over the iron railing into the foe on the other side.
// Anchor: the bright arc, and where its leap lands. Layers: church, stones -> foe, sword -> railing -> arc, leaps -> him -> blade -> rain.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), W3 = require('../parts_bw3'), A = require('../parts_al'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_arc_cut', { land: [250, 330] }), L = [560, 260], lit = '#c8d4ff'; T.rainYard(C);
  T.headstone(C, [62, 470], 34, 78, -7, { top: 1 }); T.headstone(C, [980, 460], 32, 74, 6, {}); T.headstone(C, [1078, 512], 42, 96, -5, { top: 1 }); T.headstone(C, [560, 446], 22, 50, 5, {});
  const M = Y.foe(C, [[214, 596], [212, 490], [214, 380], [232, 296], [252, 244]], 0.84, 1, { L, lit, eyes: 'wide', seed: 5, head: -16, rimW: 4.4, glow: 0.2 });
  M.sword([188, 312], [104, 292], [70, 214], -112, 120, 9); M.arm([256, 312], [330, 350], [382, 298], 'open', true);
  T.railing(C, [470, 640, 470], [402, 432, 372], 9);
  return C.svg();
};
