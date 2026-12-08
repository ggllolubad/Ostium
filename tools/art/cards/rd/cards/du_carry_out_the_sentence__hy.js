'use strict';
// Behead (hybrid): the duelist's two-handed cut comes down across a kneeling foe's neck.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_carry_out_the_sentence', { land: [760, 330] }), pal = C.pal;
  const F = hy.foe(C, 'kneel', { at: [860, 600], h: 540 });
  const pose = { torso: 20, head: -10, upperarm_n: -86, forearm_n: -2, hand_n: -4, upperarm_f: 110, forearm_f: 30, thigh_n: -52, shin_n: 60, thigh_f: 46, cape: -50 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 470], scale: 1.08, rot: 4, hide: ['dagger'], hand: 'hand_n' }), tip = R.tip('rapier'), hand = R.J('hand_n');
  const neck = [F.head[0] + 10, F.head[1] + 60];
  C.smear([hand[0] - 300, hand[1] + 40], [neck[0] + 160, neck[1] - 10], 70, 60);
  R.draw();
  hy.hit(C, neck, 120, [1, 0]);
  return C.svg();
};
