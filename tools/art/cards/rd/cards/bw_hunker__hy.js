'use strict';
// Hunker (hybrid): the bulwark crouched behind the door; a foe's cleaver comes down and breaks on it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hunker', { land: [720, 250] }), pal = C.pal;
  const pose = { torso: 14, head: 4, thigh_n: -60, shin_n: 80, thigh_f: 30, shin_f: 30, upperarm_f: -14, forearm_f: -6, upperarm_n: -20, forearm_n: -30, hand_n: 40 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [420, 500], scale: 1.18, rot: -3 }), face = R.most('door', [1, -0.4]);
  hy.foe(C, 'strike', { at: [face[0] + 190, 610], h: 480 });
  R.draw();
  hy.hit(C, [face[0] + 10, face[1] + 40], 110, [-1, 0.3]);
  return C.svg();
};
