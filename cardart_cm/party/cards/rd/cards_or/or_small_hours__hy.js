'use strict';
// Small Hours (OR, 2026-12-23). High in a clock tower, the great dial lit from behind, hands at three. The clock-keeper throws her weight on a lever, both fists round it -> the great pendulum bob swings across into the first foe's breast -> who staggers back, arms flung wide, on to the second.
// Anchor: the bob at the first foe's breast. Layers: tower, dial, works -> second foe -> first foe -> rod and bob -> her far arm -> her -> lever -> near fist.
const OF = require('../parts_orf'), { K, PV, U, O, Q, hy, foe, clip } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_small_hours', { land: [560, 260] }), L = [560, 236], lit = '#ffe2a8'; O.clockTower(C, { c: [540, 238], R: 206 });
  const F2 = foe(C, [1008, 604], 0.78, -1, { L, lit, head: -8, bend: [-4, -6, -12, -14, -6], seed: 9 }); F2.back([-94, -250], [-92, -190], null); OF.heldCleaver(C, F2.M, F2.z(-92, -186), 96, { k: 0.78, sd: -1, wk: 0.9, rim: '#d8b88c' }); F2.M.arm(F2.z(20, -286), F2.z(62, -216), F2.z(50, -130), 'open');
  const F1 = foe(C, [778, 606], 0.86, -1, { L, lit, head: -16, bend: [4, 2, -10, -26, -34], near: { sh: [-10, -290], el: [80, -326], wr: [104, -410], hand: 'fist' } }); OF.heldCleaver(C, F1.M, F1.z(106, -424), -118, { k: 0.9, sd: 1, wk: 0.94, rim: '#e8c898' }); F1.back([-106, -220], [-100, -130], 'open');
  const bob = [640, 424]; O.pendulum(C, [440, -60], bob, 74); O.knockLines(C, [716, 450], 18);
  const top = [410, 226], ft = [318, 584]; U.feetShadow(C, [96, 240], 604);
  const R = Q.seer(C, { cls: 'oracle_chronomancer', at: [152, 440], scale: 1.08, torso: 20, head: -4, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: U.L2(ft, top, 0.62), hand: 'fist', abs: 14, dir: [0, 1] }, f: { to: U.L2(ft, top, 0.84), hand: 'fist', abs: 10, dir: [0, 1] } });
  R.draw({ mid: () => { O.lever(C, ft, top); clip(C, 'M322,230H440V318H322Z', () => R.arm('f')); } });
  return C.svg();
};
