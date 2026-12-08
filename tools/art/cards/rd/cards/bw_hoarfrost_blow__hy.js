'use strict';
// Rimed Mace (hybrid): a level swing of the mace, frost trailing off its head, rime bursting on the foe it hits.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_blow', { land: [830, 300] }), pal = C.pal;
  const pose = { torso: 24, head: 4, upperarm_n: -98, forearm_n: -14, hand_n: 150, thigh_n: -38, shin_n: 42, thigh_f: 34, upperarm_f: 6 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [330, 490], scale: 1.15, rot: 4, hand: 'hand_n' }), head = R.tip('mace');
  const F = hy.foe(C, 'recoil', { at: [910, 600], h: 520 });
  hy.stream(C, 'frost', [[head[0] - 420, head[1] + 160], [head[0] - 220, head[1] + 60], [head[0] - 30, head[1]]], 24);
  R.draw();
  hy.hit(C, [head[0] + 40, head[1]], 115, [1, 0], { on: F });
  return C.svg();
};
