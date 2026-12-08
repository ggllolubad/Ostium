'use strict';
// Thunder Lunge (hybrid): the lunge with the storm in it: lightning runs down the blade and leaps from the point into
// the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_thunder_lunge', { land: [920, 280], course: 'lightning' }), pal = C.pal;
  const pose = { torso: 35, head: -25, thigh_n: -70, shin_n: 75, thigh_f: 55, shin_f: 5, foot_f: -20, upperarm_n: -70, forearm_n: -4, hand_n: -6, upperarm_f: 125, forearm_f: 35, cape: -38 };
  const R0 = hy.heroProbe(C, 'duelist', pose, { at: [300, 450], scale: 1.08, rot: 2, hand: 'hand_n' }), hand = R0.J('hand_n'), tip = R0.tip('rapier');
  C.streaks({ from: [hand[0] - 100, hand[1]], dir: [1, -0.05], n: 12, len: 460, spread: 200, col: pal[3], op: 0.35 });
  const F = hy.foe(C, 'recoil', { at: [930, 600], h: 520 });
  R0.draw();
  hy.stream(C, 'lightning', [hand, [(hand[0] + tip[0]) / 2, (hand[1] + tip[1]) / 2 - 6], tip, [(tip[0] + 880) / 2, tip[1] + 10], [870, tip[1] + 30]], 26);
  hy.hit(C, [880, tip[1] + 30], 140, [1, 0], { on: F });
  return C.svg();
};
