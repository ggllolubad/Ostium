'use strict';
// Ink Dart (hybrid): the elementalist flicks two fingers off the open book; a dart of ink flies straight into a foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_ink_dart', { land: [860, 300] }), pal = C.pal;
  const pose = { torso: 8, head: -8, upperarm_n: -42, forearm_n: 46, hand_n: -10, upperarm_f: 60, forearm_f: -20, thigh_n: -36, shin_n: 36, thigh_f: 30 };
  const R = hy.heroProbe(C, 'elementalist', pose, { at: [300, 480], scale: 1.1, rot: 3, hide: ['sign'], hand: 'hand_n' }), hand = R.J('hand_n');
  const F = hy.foe(C, 'recoil', { at: [930, 600], h: 520 });
  C.streaks({ from: [hand[0] + 200, hand[1]], dir: [1, 0], n: 8, len: 300, spread: 40, col: pal[3], op: 0.5 });
  R.draw();
  hy.stream(C, 'water', [[hand[0] + 40, hand[1]], [(hand[0] + 840) / 2, hand[1] - 6], [840, hand[1] + 4]], 16);
  hy.hit(C, [860, hand[1] + 6], 110, [1, 0], { on: F });
  return C.svg();
};
