'use strict';
// Unburden (spill_the_rot; hx-c K, 2026-12-22; second picture: nothing is carried by anybody). A pale quarry floor by day, level ground. She stands up straight and flings both open hands wide -> the black slime and the boils that were on her leave at her fingertips, fly across thinning and tearing -> they break out over the armed foe, who stands upright, rocked back, staring at what is on its breast and arm.
// Anchor: the two throws of slime. Layers: quarry -> foe, sword -> slime on it -> her -> slime in the air -> her hands.
const K = require('../r2kit'), O = require('../parts_or2'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spill_the_rot', { land: [800, 300] }), lit = '#fff2cc'; Z.quarryFloor5(C);
  Z.shade(C, 890, 600, 150, 16, 0.6); const M = Y.foe(C, [[880, 604], [882, 504], [892, 404], [914, 322], [934, 274]], 0.86, -1, { L: [420, 160], lit, eyes: 'wide', head: -14, seed: 5, rimW: 3.8, alw: 3.4 });
  M.sword([956, 334], [1034, 386], [1050, 300], -98, 170, 10);
  Z.slimeHit(C, [[838, 346], [862, 326], [900, 334], [930, 356], [928, 388], [906, 398], [896, 430], [876, 446], [862, 420], [846, 408], [828, 378]], [[884, 432, 74, 9], [912, 392, 60, 7], [856, 414, 48, 7]], [[866, 356, 13], [894, 372, 17], [874, 406, 12], [914, 366, 9]]);
  M.arm([892, 336], [800, 400], [790, 306], 'open', true); Z.slimeHit(C, [[770, 352], [784, 336], [806, 342], [816, 366], [840, 376], [846, 392], [820, 404], [796, 412], [776, 396]], [[806, 402, 52, 7], [784, 398, 34, 6]], [[792, 364, 10], [814, 386, 13]]);
  const o = { at: [226, 402], scale: 0.99, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, gn = [400, 318], gf = [420, 184]; Z.shade(C, 236, 584, 130, 12, 0.6); const R = U.fit(C, 'hexweaver', { torso: -8, head: -6, skirt: 16 }, o, { n: gn, f: gf, feet: { n: [160, 574], f: [318, 574] } });
  K.lit(C, () => { R.draw(); }, { dx: 7, dy: 3, rim: lit });
  const hands = () => { O.palm(C, gf, -24, 0.92, { skin: '#a88464', spread: 0.8, curl: 0.06 }); O.palm(C, gn, 8, 0.94, { skin: '#a88464', spread: 0.8, curl: 0.06, flip: true }); }; hands();
  Z.slimeFling(C, [
    [[[464, 156], [510, 134], [566, 118], [640, 122], [708, 150], [752, 208], [784, 290], [796, 346]], [1.5, 4, 13, 19, 9, 15, 8, 12]], [[[474, 172], [520, 158], [580, 132], [640, 128]], [1.5, 4, 8, 6]], [[[468, 188], [530, 186], [600, 166], [660, 138]], [1.5, 3, 7, 5]],
    [[[452, 306], [506, 292], [566, 280], [630, 288], [700, 312], [770, 330], [846, 352]], [1.5, 5, 16, 22, 9, 15, 13]], [[[454, 324], [516, 318], [580, 300], [640, 292]], [1.5, 4, 8, 6]], [[[444, 340], [520, 342], [600, 322], [668, 304]], [1.5, 3, 7, 4]]],
    { boils: [[566, 118, 9], [632, 124, 13], [724, 166, 9], [566, 282, 11], [628, 290, 14], [768, 332, 9]], drops: [[600, 86, 6, 0], [676, 104, 8, 20], [690, 190, 7, 40], [742, 140, 6, 40], [612, 196, 5, 10], [566, 244, 6, 5], [690, 268, 8, 20], [740, 286, 6, 25], [716, 354, 7, 25], [640, 352, 6, 15], [560, 366, 5, 10], [770, 236, 5, 60]] });
  return C.svg();
};
