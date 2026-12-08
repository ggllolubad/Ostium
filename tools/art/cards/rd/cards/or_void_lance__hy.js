'use strict';
// Void Lance (hybrid): the oracle's open hand thrown out, a shaft of the void from the palm; where it lands the foe is
// bored through and reels.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_void_lance', { land: [900, 290] });
  const pose = { torso: 16, head: -8, upperarm_f: -84, forearm_f: -6, hand_f: -10, upperarm_n: 40, forearm_n: -30, thigh_n: -34, shin_n: 34, thigh_f: 30 };
  const R0 = hy.heroProbe(C, 'oracle', pose, { at: [300, 470], scale: 1.1, rot: 2, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }), hand = R0.J('hand_f');
  const F = hy.foe(C, 'recoil', { at: [940, 600], h: 520 });
  R0.draw();
  const end = [890, hand[1] + 10];
  hy.stream(C, 'void', [[hand[0] + 30, hand[1]], [(hand[0] + end[0]) / 2, hand[1] - 10], end], 46);
  hy.hit(C, end, 150, [1, 0], { on: F });
  return C.svg();
};
