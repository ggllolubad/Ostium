'use strict';
// Rimed Mace (hybrid): a high flat swing over the door, the mace square to the raised forearm, frost trailing off its
// head and rime bursting where it lands on the foe's head
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [830, 260] }), pal = C.pal;
  const pose = { torso: 24, head: 6, upperarm_n: -165, forearm_n: 50, hand_n: 136, thigh_n: -38, shin_n: 42, thigh_f: 34 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [320, 600], scale: 1.0, rot: 4, hand: 'hand_n' }), head = R.tip('mace');
  const F = hy.foeAt(C, 'stand', 'head', [head[0] + 38, head[1] + 62], { h: 500, feet: 612, fit: true });
  hy.stream(C, 'frost', [[head[0] - 440, head[1] + 60], [head[0] - 240, head[1] + 10], [head[0] - 40, head[1]]], 22);
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.25, -1], { on: F });
  return C.svg();
};
