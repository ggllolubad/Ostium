'use strict';
// Supple Wrist (helper E, 2026-12-22). A tower stair by night, one lamplit window, everything else near blue-black. Very large, his gloved fist and the steel cup of his hilt -> the blade has rolled once round the foe's sword, a coil of light -> the sword is spinning up out of its open fingers.
// Anchor: the fist. Layers: stair -> foe's hood -> coil -> sword in the air -> its open hand -> blade, hilt back -> fist -> cup, knuckle-bow.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_turn_of_the_wrist', { land: [740, 250] }), L = [250, 130], lit = '#ffd08c'; T.stairNight(C);
  const M = Y.foe(C, [[1130, 900], [1120, 720], [1100, 560], [1072, 420], [1044, 330]], 1.36, -1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 5, glow: 0.18 });
  const g = [330, 418], a = -22, Lb = 470;
  T.coil(C, [738, 196], 132, 60, 400, 180, 17, { rot: 38 });
  C.g('translate(742,150) rotate(-52)', C2 => W.sword(C2, [-150, 0], [190, 0], { w: 15 })); T.coil(C, [738, 196], 132, 60, 180, 52, 30, { rot: 38, w0: 17, op: 0.9 });
  M.arm([1040, 470], [1010, 640], [900, 480], 'open', true);
  const o = { at: [-300, 1180], scale: 4.2, hide: ['rapier', 'dagger', 'cape'] };
  const R = U.fit(C, 'duelist', { torso: 0 }, o, { n: g }); U.rapier(C, g, a, Lb, { k: 3.6, part: 'blade' }); T.bigHilt(C, g, a, 3.7, 'back'); BM.litUp(C, () => R.draw(), { dx: 4, dy: 12, rim: '#ffd08c', k: 1.55 }); T.bigHilt(C, g, a, 3.7, 'pommel'); T.bigHilt(C, g, a, 3.7, 'front');
  return C.svg();
};
