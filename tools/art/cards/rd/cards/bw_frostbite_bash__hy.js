'use strict';
// Hailstone (hybrid): the mace comes down from overhead like the hail falling round it; the foe cowers under both.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_frostbite_bash', { land: [800, 300] }), pal = C.pal;
  const pose = { torso: 30, head: 10, upperarm_n: -120, forearm_n: -30, hand_n: 120, upperarm_f: -10, forearm_f: -40, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [360, 520], scale: 1.15, rot: 6, hand: 'hand_n' }), head = R.tip('mace');
  hy.fall(C, 'frost', [560, 60, 1100, 520], 22, { slant: 0.35 });
  const F = hy.foe(C, 'kneel', { at: [Math.min(940, head[0] + 170), 600], h: 520 });
  C.smear([head[0] - 260, head[1] - 260], [head[0] + 10, head[1] + 10], -90, 70, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 20, head[1] + 30], 120, [0.6, 1], { on: F });
  return C.svg();
};
