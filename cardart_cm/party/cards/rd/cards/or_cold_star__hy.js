'use strict';
// Cold Star (hybrid): the oracle holds a palm up; a cold star hangs over the foe and falls on it, and the rime takes
// its shoulders where the star's light lands.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_cold_star', { land: [760, 150] }), pal = C.pal;
  const F = hy.foe(C, 'cower', { at: [900, 600], h: 480 });
  const pose = { torso: 10, head: -30, upperarm_f: -150, forearm_f: -10, hand_f: -20, upperarm_n: 30, forearm_n: -30, thigh_n: -30, shin_n: 30, thigh_f: 26 };
  hy.hero(C, 'oracle', pose, { at: [300, 480], scale: 1.1, rot: 3, hide: ['hourglass', 'robe_front'], hand: 'hand_f' });
  const star = [700, 110], land = [F.head[0] - 20, F.head[1] + 180];
  hy.stream(C, 'frost', [star, [(star[0] + land[0]) / 2 - 10, (star[1] + land[1]) / 2], land], 14);
  hy.hit(C, star, 110, [0.4, 1], { el: 'frost' });
  hy.E.cling(C, 'frost', F);
  return C.svg();
};
