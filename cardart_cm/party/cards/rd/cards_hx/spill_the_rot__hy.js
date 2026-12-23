'use strict';
// Unburden (spill_the_rot; hx-c K, 2026-12-22; second picture: nothing is carried by anybody). A pale quarry floor by day, level ground. She stands up straight and flings both open hands wide -> the black slime and the boils that were on her leave at her fingertips, fly across thinning and tearing -> they break out over the armed foe, who stands upright, rocked back, staring at what is on its breast and arm.
// Anchor: the slime in flight. Layers: quarry -> foe, sword -> slime on its breast -> slime in the air -> its near arm, slime on that -> her, her hands.
const K = require('../r2kit'), O = require('../parts_or2'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), HU = require('../parts_hxu'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spill_the_rot', { land: [800, 300] }), lit = '#fff2cc'; require('../parts_hxr').quarryWall(C); X.body(C, smooth([[362, 249], [440, 248], [512, 250], [512, 295], [362, 295]], true, 0.08), { col: '#a2987e', dark: '#4c4434', lite: '#fffbe0', w: 3, r: 9, sh: [-4, 7], k: 0.6 });
  Z.shade(C, 890, 600, 150, 16, 0.6); const M = Y.foe(C, [[880, 604], [882, 504], [892, 404], [914, 322], [934, 274]], 0.86, -1, { L: [420, 160], lit, eyes: 'wide', head: -14, seed: 5, rimW: 3.8, alw: 3.4 });
  M.sword([956, 334], [1060, 396], [1078, 316], -87, 176, 11);
  Z.slimeHit(C, [[838, 346], [862, 326], [900, 334], [930, 356], [928, 388], [906, 398], [896, 430], [876, 446], [862, 420], [846, 408], [828, 378]], [[884, 432, 74, 9], [912, 392, 60, 7], [856, 414, 48, 7]], [[866, 356, 13], [894, 372, 17], [874, 406, 12], [914, 366, 9]]);
  Z.slimeSheet(C, [[[[516, 138], [560, 122], [620, 126], [696, 164], [770, 240], [846, 330]], 11, 46], [[[440, 318], [520, 290], [610, 282], [710, 300], [850, 352]], 11, 52]],
    [[626, 142, 10], [706, 186, 13], [752, 250, 14], [560, 288, 8], [660, 296, 13], [728, 322, 12]], [], { seed: 6 });
  M.arm([892, 336], [800, 400], [790, 306], 'open', true); Z.slimeHit(C, [[770, 352], [784, 336], [806, 342], [816, 366], [840, 376], [846, 392], [820, 404], [796, 412], [776, 396]], [[806, 402, 52, 7], [784, 398, 34, 6]], [[792, 364, 10], [814, 386, 13]]);
  const o = { at: [226, 402], scale: 0.99, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, gn = [400, 318], gf = [466, 168]; Z.shade(C, 236, 584, 130, 12, 0.6); const R = U.fit(C, 'hexweaver', { torso: -8, head: -6, skirt: 16 }, o, { n: gn, f: gf, feet: { n: [160, 574], f: [318, 574] } });
  K.lit(C, () => { R.draw(); Z.farSleeve(C, R, 0.99); }, { dx: 7, dy: 3, rim: lit });
  const hands = () => { for (const [w, a, b] of [[gf, 'f', -26], [gn, 'n', 4]]) { const g = U.ang(R.J('forearm_' + a), R.J('hand_' + a)); HU.palm6(C, w, b, 1.02, { side: a === 'f' ? 1 : -1 }); require('../parts_hxr').wraps(C, w, g, 15); } }; hands();
  return C.svg();
};
