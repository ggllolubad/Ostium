'use strict';
// Backdraft (hybrid): the elementalist pulls the air back and the fire rolls out over the whole line of foes.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('el_backdraft', { land: [780, 300], course: 'fire' }), pal = C.pal;
  hy.foe(C, 'cower', { at: [1010, 580], h: 450, back: true });
  const F = hy.foe(C, 'recoil', { at: [860, 600], h: 500 });
  hy.foe(C, 'cower', { at: [690, 590], h: 460, back: true });
  const pose = { torso: 6, head: -10, upperarm_n: -42, forearm_n: 46, hand_n: -10, upperarm_f: 60, forearm_f: -20, thigh_n: -40, shin_n: 40, thigh_f: 34 };
  const R = hy.heroProbe(C, 'elementalist', pose, { at: [260, 490], scale: 1.05, rot: 2, hide: ['sign'], hand: 'hand_n' }), hand = R.J('hand_n');
  hy.stream(C, 'fire', [[hand[0] + 20, hand[1]], [560, hand[1] + 40], [760, 500], [1080, 530]], 50);
  R.draw();
  hy.hit(C, [840, 500], 160, [1, 0.2], { on: F });
  return C.svg();
};
