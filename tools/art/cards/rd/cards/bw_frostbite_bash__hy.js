'use strict';
// Hailstone (hybrid): the mace comes down out of the hail from over the helm, arm and haft in one line, and lands on
// the shoulder of a foe already hunching under the falling ice.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_frostbite_bash', { land: [760, 290] }), pal = C.pal;
  const pose = { torso: 50, head: 25, upperarm_n: -150, forearm_n: 10, hand_n: 140, thigh_n: -50, shin_n: 50, thigh_f: 40 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [210, 575], scale: 1.15, rot: 4, hand: 'hand_n' }), head = R.tip('mace');
  hy.fall(C, 'frost', [520, 40, 1100, 520], 20, { slant: 0.35 });
  const F = hy.foeAt(C, 'cower', 'shoulder', [head[0] + 14, head[1] + 10], { h: 520, feet: 612 });
  R.draw();
  hy.hit(C, [head[0] + 12, head[1] + 14], 115, [0.5, 0.85], { on: F });
  return C.svg();
};
