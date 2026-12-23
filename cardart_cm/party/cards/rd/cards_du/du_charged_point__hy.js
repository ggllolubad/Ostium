'use strict';
// Charged Point (helper G, 2026-12-22). Night over a copper roof, a storm hanging. The point of his blade stops a hand short of the foe -> a blue-white bead burns on it -> fine threads have already found the rivets of the breastplate.
// Anchor: the bead on the point. Layers: sky, roof -> foe, plate -> him -> blade -> threads, bead -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), A = require('../parts_al'), T = require('../parts_du7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_charged_point', { land: [610, 340] }), L = [610, 330], lit = '#b8ccff'; T.copperRoofs(C);
  const M = Y.foe(C, [[1010, 1080], [1004, 860], [992, 640], [962, 430], [930, 270]], 1.72, -1, { L, lit, eyes: 'wide', seed: 5, head: 10, rimW: 5.5, glow: 0.16 });
  const B = T.breastplate7(C, M);
  return C.svg();
};
