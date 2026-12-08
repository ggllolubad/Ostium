'use strict';
// Rimed Mace (hybrid): a high flat swing over the door, frost trailing off the mace head, rime bursting on the foe
// where it lands.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [830, 260] }), pal = C.pal;
  const pose = { torso: 24, head: 6, upperarm_n: -165, forearm_n: 50, hand_n: 145, thigh_n: -38, shin_n: 42, thigh_f: 34 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [320, 600], scale: 1.0, rot: 4, hand: 'hand_n' }), head = R.tip('mace');
  const F = hy.foe(C, 'recoil', { at: [head[0] + 120, 610], h: 500 });
  hy.stream(C, 'frost', [[head[0] - 440, head[1] + 60], [head[0] - 240, head[1] + 10], [head[0] - 40, head[1]]], 22);
  R.draw();
  hy.hit(C, [head[0] + 30, head[1] + 10], 120, [1, 0], { on: F });
  return C.svg();
};
