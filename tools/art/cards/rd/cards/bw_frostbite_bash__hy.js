'use strict';
// Hailstone (hybrid): the mace comes down from high over the helm like the hail falling round it, rimed, onto the
// shoulder of a foe on one knee.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_frostbite_bash', { land: [800, 330] }), pal = C.pal;
  const pose = { torso: 24, head: 6, upperarm_n: -165, forearm_n: 50, hand_n: 180, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [330, 600], scale: 1.0, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), hand = R.J('hand_n');
  hy.fall(C, 'frost', [520, 40, 1100, 520], 20, { slant: 0.35 });
  const F = hy.foe(C, 'kneel', { at: [head[0] + 110, 610], h: 520 });
  R.draw();
  hy.hit(C, [head[0] + 10, head[1] + 20], 130, [0.5, 1], { on: F });
  return C.svg();
};
