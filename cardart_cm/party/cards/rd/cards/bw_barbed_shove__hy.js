'use strict';
// Repel (hybrid): the bulwark drives the door flat into a foe and shoves it back off its feet; the door's barbs bite.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_barbed_shove', { land: [780, 330] }), pal = C.pal;
  const pose = { torso: 22, head: -4, upperarm_f: -56, forearm_f: 12, hand_f: 34, upperarm_n: 20, forearm_n: -30, thigh_n: -56, shin_n: 52, thigh_f: 44, shin_f: 4 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [300, 520], scale: 1.12, rot: 3 }), face = R.most('door', [1, 0]);
  C.streaks({ from: [face[0] - 80, face[1] + 40], dir: [1, 0], n: 12, len: 480, spread: 200, col: pal[3], op: 0.4 });
  hy.foeAt(C, 'recoil', 'front', [face[0] + 20, face[1] + 60], { h: 520, feet: 610 });
  hy.hit(C, [face[0] + 10, face[1] + 40], 140, [1, -0.1]);
  R.draw();
  return C.svg();
};
