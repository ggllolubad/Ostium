'use strict';
// Rimed Mace (hybrid): a flat swing at shoulder height over the door, arm and haft in one line, frost trailing off the
// mace head and bursting on the foe's shoulder where it lands.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [780, 270] }), pal = C.pal;
  const pose = { torso: 45, head: 15, upperarm_n: -150, forearm_n: 0, hand_n: 140, thigh_n: -48, shin_n: 48, thigh_f: 38 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [210, 575], scale: 1.15, rot: 4, hand: 'hand_n' }), head = R.tip('mace'), hand = R.J('hand_n');
  const F = hy.foeAt(C, 'recoil', 'shoulder', [head[0] + 16, head[1] + 6], { h: 520, feet: 612 });
  hy.stream(C, 'frost', [[hand[0] - 300, hand[1] + 40], [hand[0] - 100, head[1] + 10], [head[0] - 40, head[1]]], 22);
  R.draw();
  hy.hit(C, [head[0] + 14, head[1] + 8], 110, [1, 0.3], { on: F });
  return C.svg();
};
