'use strict';
// Overhand (hybrid): the bulwark's arm high over the helm and the rim of the door, the mace coming down on a foe
// already on one knee; the head lands on its shoulder.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [800, 320] }), pal = C.pal;
  const pose = { torso: 24, head: 6, upperarm_n: -175, forearm_n: 60, hand_n: 175, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [330, 600], scale: 1.0, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), hand = R.J('hand_n');
  const F = hy.foe(C, 'kneel', { at: [head[0] + 110, 610], h: 520 });
  C.smear([hand[0] - 60, hand[1] - 120], [head[0] + 10, head[1] + 10], -120, 70, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 10, head[1] + 20], 130, [0.5, 1], { on: F });
  return C.svg();
};
