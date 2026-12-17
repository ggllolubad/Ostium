'use strict';
// Time Shear (hybrid): the oracle's hand cuts the air from low to high; a seam of the void opens through the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_time_shear', { land: [840, 300] }), pal = C.pal;
  const F = hy.foe(C, 'recoil', { at: [900, 600], h: 520 });
  const pose = { torso: 20, head: -16, upperarm_f: -130, forearm_f: -20, hand_f: -20, upperarm_n: 40, forearm_n: -30, thigh_n: -40, shin_n: 40, thigh_f: 34 };
  const R = hy.heroProbe(C, 'oracle', pose, { at: [310, 480], scale: 1.1, rot: 3, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }), hand = R.J('hand_f');
  R.draw();
  hy.stream(C, 'void', [[hand[0] + 20, hand[1]], [640, 200], [820, 300], [1000, 440]], 22);
  hy.hit(C, [840, 320], 120, [1, 0.6], { on: F });
  return C.svg();
};
