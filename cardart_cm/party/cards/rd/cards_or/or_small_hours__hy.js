'use strict';
// Small Hours (OR, 2026-12-23). High in a clock tower, the great dial lit from behind, hands at three. The clock-keeper throws her weight on a lever, both fists round it -> the great pendulum bob swings across into the first foe's breast -> who staggers back, arms flung wide, on to the second.
// Anchor: the bob at the first foe's breast. Layers: tower, dial, works -> second foe -> first foe -> rod and bob -> her far arm -> her -> lever -> near fist.
const { K, PV, U, O, Q, hy, foe } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_small_hours', { land: [560, 260] }), L = [560, 236], lit = '#ffe2a8'; O.clockTower(C, { c: [540, 238], R: 206 });
  const F2 = foe(C, [1014, 604], 0.78, -1, { L, lit, head: -8, bend: [-6, -8, -14, -14, -6], seed: 9, near: { el: [70, -236], wr: [84, -316], hand: 'open' } }); F2.axe([-108, -300], [-112, -390], -84, 104, 1, 72, 74);
  const F1 = foe(C, [806, 606], 0.86, -1, { L, lit, head: -16, bend: [4, 2, -10, -26, -34], near: { sh: [-10, -290], el: [76, -330], wr: [92, -420], hand: 'open' } }); F1.back([-122, -236], [-150, -170], 'open');
  const bob = [672, 420]; O.pendulum(C, [470, -60], bob, 74); O.knockLines(C, [746, 446], 18);
  const top = [410, 226], ft = [318, 584]; U.feetShadow(C, [96, 240], 604);
  const R = Q.seer(C, { cls: 'oracle_chronomancer', at: [152, 440], scale: 1.08, torso: 20, head: -4, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: U.L2(ft, top, 0.62), hand: 'fist', abs: 14, dir: [0, 1] }, f: { to: U.L2(ft, top, 0.84), hand: 'fist', abs: 10, dir: [0, 1] } });
  R.draw({ mid: () => { O.lever(C, ft, top); R.over('f', ['index', 'middle', 'ring', 'little']); } });
  return C.svg();
};
