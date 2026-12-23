'use strict';
// Unburden (spill_the_rot; hx-c K, 2026-12-22; second picture: nothing is carried by anybody). A pale quarry floor by day, level ground. She stands up straight and flings both open hands wide -> the black slime and the boils that were on her leave at her fingertips, fly across thinning and tearing -> they break out over the armed foe, who stands upright, rocked back, staring at what is on its breast and arm.
// Anchor: the slime in flight. Layers: quarry -> foe, sword -> slime on its breast -> slime in the air -> its near arm, slime on that -> her, her hands.
const K = require('../r2kit'), O = require('../parts_or2'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spill_the_rot', { land: [800, 300] }), lit = '#fff2cc'; require('../parts_hxr').quarryFloor6(C);
  Z.shade(C, 890, 600, 150, 16, 0.6); const M = Y.foe(C, [[880, 604], [882, 504], [892, 404], [914, 322], [934, 274]], 0.86, -1, { L: [420, 160], lit, eyes: 'wide', head: -14, seed: 5, rimW: 3.8, alw: 3.4 });
  M.sword([956, 334], [1046, 390], [1070, 306], -90, 170, 10);
  Z.slimeHit(C, [[838, 346], [862, 326], [900, 334], [930, 356], [928, 388], [906, 398], [896, 430], [876, 446], [862, 420], [846, 408], [828, 378]], [[884, 432, 74, 9], [912, 392, 60, 7], [856, 414, 48, 7]], [[866, 356, 13], [894, 372, 17], [874, 406, 12], [914, 366, 9]]);
  Z.slimeSheet(C, [[[[452, 170], [516, 134], [600, 130], [690, 166], [770, 240], [846, 330]], 11, 46], [[[440, 318], [520, 290], [610, 282], [710, 300], [850, 352]], 11, 52]],
    [[626, 142, 10], [706, 186, 13], [752, 250, 14], [560, 288, 8], [660, 296, 13], [728, 322, 12]], [[566, 98, 4], [650, 100, 6], [716, 128, 5], [776, 180, 6], [566, 226, 4], [640, 232, 5], [604, 340, 5], [692, 366, 6], [500, 336, 3]], { seed: 6 });
  M.arm([892, 336], [800, 400], [790, 306], 'open', true); Z.slimeHit(C, [[770, 352], [784, 336], [806, 342], [816, 366], [840, 376], [846, 392], [820, 404], [796, 412], [776, 396]], [[806, 402, 52, 7], [784, 398, 34, 6]], [[792, 364, 10], [814, 386, 13]]);
  const o = { at: [226, 402], scale: 0.99, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, gn = [400, 318], gf = [420, 184]; Z.shade(C, 236, 584, 130, 12, 0.6); const R = U.fit(C, 'hexweaver', { torso: -8, head: -6, skirt: 16 }, o, { n: gn, f: gf, feet: { n: [160, 574], f: [318, 574] } });
  K.lit(C, () => { R.draw(); Z.farSleeve(C, R, 0.99); }, { dx: 7, dy: 3, rim: lit });
  const hands = () => { O.palm(C, gf, -24, 0.92, { skin: '#a88464', spread: 0.8, curl: 0.06 }); O.palm(C, gn, 8, 0.94, { skin: '#a88464', spread: 0.8, curl: 0.06, flip: true }); }; hands();
  return C.svg();
};
