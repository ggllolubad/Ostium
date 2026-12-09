'use strict';
// Overhand (hybrid): the bulwark leans over the rim of the door and brings the mace down from above the helm; arm and
// haft run in one line from the shoulder, and the head lands where that line ends, on the foe's collarbone.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_over_the_rim', { land: [760, 260] }), pal = C.pal;
  const pose = { torso: 50, head: 25, upperarm_n: -150, forearm_n: 10, hand_n: 150, thigh_n: -50, shin_n: 50, thigh_f: 40 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [210, 575], scale: 1.15, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), hand = R.J('hand_n');
  const F = hy.foeAt(C, 'stand', 'shoulder', [head[0] + 14, head[1] + 10], { h: 520, feet: 612 });
  C.smear([hand[0] - 40, hand[1] - 260], [head[0] + 6, head[1] + 4], -150, 70, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 12, head[1] + 14], 110, [0.5, 0.85], { on: F });
  return C.svg();
};
