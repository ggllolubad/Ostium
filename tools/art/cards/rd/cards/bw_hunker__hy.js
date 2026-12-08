'use strict';
// Hunker (hybrid): the bulwark crouched behind the door; a foe's cleaver comes down on the door's top edge and stops
// there.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hunker', { land: [720, 250] });
  const pose = { torso: 14, head: 4, thigh_n: -60, shin_n: 80, thigh_f: 30, shin_f: 30, upperarm_f: -14, forearm_f: -6, upperarm_n: -20, forearm_n: -30, hand_n: 40 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [400, 500], scale: 1.12, rot: -3 }), edge = R.most('door', [0.3, -1]);
  hy.foeAt(C, 'chop', 'blade', [edge[0] + 6, edge[1] - 4], { h: 500, feet: 610 });
  R.draw();
  hy.hit(C, [edge[0], edge[1] + 6], 100, [-1, 0.6]);
  return C.svg();
};
