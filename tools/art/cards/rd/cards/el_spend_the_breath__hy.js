'use strict';
// Vent (hybrid): the elementalist throws both hands out and everything held in goes at once, a roaring gush of fire
// that lifts the foe off its feet.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_spend_the_breath', { land: [860, 300], course: 'fire' }), pal = C.pal;
  const pose = { torso: 10, head: -12, upperarm_n: -42, forearm_n: 46, hand_n: -20, upperarm_f: -50, forearm_f: 40, thigh_n: -50, shin_n: 50, thigh_f: 44 };
  const R = hy.heroProbe(C, 'elementalist', pose, { at: [290, 480], scale: 1.1, rot: 4, hide: ['sign', 'book'], hand: 'hand_n' }), hand = R.J('hand_n');
  const F = hy.foe(C, 'recoil', { at: [940, 600], h: 520 });
  R.draw();
  hy.stream(C, 'fire', [[hand[0] + 30, hand[1]], [hand[0] + 200, hand[1] - 20], [700, hand[1] - 10], [860, hand[1]]], 80);
  hy.hit(C, [870, hand[1]], 170, [1, 0], { on: F });
  return C.svg();
};
