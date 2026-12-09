'use strict';
// Overhand (hybrid): the bulwark's arm high over the helm and the rim of the door; the mace, held square to the
// raised forearm, comes over and lands on the foe's head.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [800, 320] }), pal = C.pal;
  const pose = { torso: 24, head: 6, upperarm_n: -175, forearm_n: 60, hand_n: 128, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [330, 600], scale: 1.0, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), hand = R.J('hand_n');
  const F = hy.foeAt(C, 'stand', 'head', [head[0] + 38, head[1] + 62], { h: 520, feet: 612, fit: true });
  C.smear([hand[0] - 140, hand[1] - 150], [head[0] + 4, head[1] - 4], -90, 60, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.25, -1], { on: F });
  return C.svg();
};
