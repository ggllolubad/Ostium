'use strict';
// Severance (hybrid): the oracle brings the raised hand down and a line of the void falls through the kneeling foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('or_severance', { land: [820, 300] }), pal = C.pal;
  const F = hy.foe(C, 'kneel', { at: [840, 600], h: 520 });
  const pose = { torso: 26, head: 6, upperarm_f: -40, forearm_f: -10, hand_f: -10, upperarm_n: -150, forearm_n: -10, thigh_n: -46, shin_n: 46, thigh_f: 40 };
  hy.hero(C, 'oracle', pose, { at: [330, 480], scale: 1.1, rot: 4, hide: ['hourglass', 'robe_front'], hand: 'hand_f' });
  hy.stream(C, 'void', [[F.head[0] - 110, 50], [F.head[0] - 80, F.head[1]], [F.head[0] - 40, 560]], 22);
  hy.hit(C, [F.head[0] - 60, F.head[1] + 140], 140, [0, 1], { on: F });
  return C.svg();
};
