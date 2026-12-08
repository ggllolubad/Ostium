'use strict';
// Cold Star (hybrid): the oracle holds a palm up; above the foe a cold star hangs and falls on it.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_cold_star', { land: [830, 200] }), pal = C.pal;
  const F = hy.foe(C, 'cower', { at: [960, 600], h: 480 });
  const pose = { torso: 10, head: -30, upperarm_f: -150, forearm_f: -10, hand_f: -20, upperarm_n: 30, forearm_n: -30, thigh_n: -30, shin_n: 30, thigh_f: 26 };
  hy.hero(C, 'oracle', pose, { at: [300, 480], scale: 1.1, rot: 3, hide: ['hourglass', 'robe_front'], hand: 'hand_f' });
  hy.stream(C, 'frost', [[700, 120], [740, 220], [790, 330]], 12);
  hy.hit(C, [690, 110], 120, [0.3, 1], { el: 'frost' });
  return C.svg();
};
