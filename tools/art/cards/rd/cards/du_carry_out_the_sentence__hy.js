'use strict';
// Behead (hybrid): the duelist's two-handed cut comes down across a kneeling foe's neck.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_carry_out_the_sentence', { land: [760, 330] }), pal = C.pal;
  const pose = { torso: 32, head: -20, thigh_n: -64, shin_n: 70, thigh_f: 52, shin_f: 5, foot_f: -20, upperarm_n: -70, forearm_n: -4, hand_n: -6, upperarm_f: 125, forearm_f: 35, cape: -38 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [260, 460], scale: 1.0, rot: 4, hide: ['dagger'], hand: 'hand_n' }), tip = R.tip('rapier'), hand = R.J('hand_n');
  const F = hy.foeAt(C, 'kneel', 'head', [tip[0] + 45, tip[1] - 95], { h: 540, feet: 610 });
  C.smear([hand[0] - 260, hand[1] + 90], [tip[0] + 30, tip[1]], 60, 60);
  R.draw();
  hy.hit(C, [tip[0] + 5, tip[1] + 4], 95, [1, 0.2]);
  return C.svg();
};
