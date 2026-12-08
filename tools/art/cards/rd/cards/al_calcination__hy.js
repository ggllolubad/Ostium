'use strict';
// Calcination (hybrid): the alchemist empties the flask over a foe on its knees and burns it down to ash.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('al_calcination', { land: [800, 340] }), pal = C.pal;
  const F = hy.foe(C, 'kneel', { at: [860, 600], h: 520 });
  const pose = { torso: 22, head: 10, upperarm_n: -100, forearm_n: -10, hand_n: 60, upperarm_f: 40, forearm_f: -30, thigh_n: -40, shin_n: 44, thigh_f: 36 };
  const R = hy.heroProbe(C, 'alchemist', pose, { at: [330, 480], scale: 1.1, rot: 3, hand: 'hand_n' }), mouth = R.tip('flask');
  R.draw();
  hy.stream(C, 'fire', [mouth, [mouth[0] + 120, mouth[1] - 30], [F.head[0] - 40, F.head[1] + 20], [F.head[0], F.head[1] + 90]], 34);
  hy.hit(C, [F.head[0] + 10, F.head[1] + 120], 150, [0.6, 1], { on: F });
  for (let i = 0; i < 26; i++) C.raw(`<circle cx="${(F.head[0] - 60 + C.r() * 260).toFixed(1)}" cy="${(F.head[1] - 120 + C.r() * 140).toFixed(1)}" r="${(2 + C.r() * 4).toFixed(1)}" fill="#8a8078" opacity="${(0.3 + C.r() * 0.5).toFixed(2)}"/>`);
  return C.svg();
};
