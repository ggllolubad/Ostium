'use strict';
// Hailstone (hybrid): the mace comes over from high above the helm like the hail falling round it, held square to the
// raised forearm, and lands rimed on the head of a foe cowering under the ice.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_frostbite_bash', { land: [800, 330] }), pal = C.pal;
  const pose = { torso: 24, head: 6, upperarm_n: -165, forearm_n: 50, hand_n: 132, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [330, 600], scale: 1.0, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), hand = R.J('hand_n');
  hy.fall(C, 'frost', [520, 40, 1100, 520], 20, { slant: 0.35 });
  const F = hy.foeAt(C, 'cower', 'head', [head[0] + 36, head[1] + 68], { h: 520, feet: 612, fit: true });
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.25, -1], { on: F });
  return C.svg();
};
