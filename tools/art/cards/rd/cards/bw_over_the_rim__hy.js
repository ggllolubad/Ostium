'use strict';
// Overhand (hybrid): the bulwark rises over the rim of the door and brings the mace down on a foe already on one knee.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [800, 300] }), pal = C.pal;
  const pose = { torso: 30, head: 10, upperarm_n: -120, forearm_n: -30, hand_n: 120, upperarm_f: -10, forearm_f: -40, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [360, 520], scale: 1.15, rot: 6, hand: 'hand_n' }), head = R.tip('mace');
  C.streaks({ from: [head[0] - 40, head[1] - 80], dir: [0.5, 1], n: 12, len: 360, spread: 140, col: pal[3], op: 0.4 });
  hy.foe(C, 'kneel', { at: [head[0] + 110, 600], h: 520 });
  C.smear([head[0] - 260, head[1] - 260], [head[0] + 10, head[1] + 10], -90, 70, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 20, head[1] + 30], 140, [0.6, 1]);
  return C.svg();
};
