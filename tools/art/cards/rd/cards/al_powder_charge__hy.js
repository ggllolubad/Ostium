'use strict';
// Powder Charge (hybrid): the alchemist has thrown and turned away; the charge goes off against the foe in a black
// burst of powder and grit.
const hy = require('../hy');
const P = require('../parts');
module.exports = () => {
  const C = hy.card('al_powder_charge', { land: [820, 300] }), pal = C.pal;
  hy.foe(C, 'recoil', { at: [920, 600], h: 520 });
  hy.hit(C, [820, 320], 200, [1, -0.1]);
  P.burstFlecks(C, [820, 320], 26, '#3a2a1a', 260);
  const pose = { torso: -6, head: -40, upperarm_n: -60, forearm_n: -80, hand_n: 0, upperarm_f: 60, forearm_f: -60, thigh_n: -40, shin_n: 40, thigh_f: 34 };
  hy.hero(C, 'alchemist', pose, { at: [300, 480], scale: 1.1, rot: 3, hide: ['flask'] });
  C.streaks({ from: [560, 300], dir: [-1, 0], n: 10, len: 300, spread: 200, col: pal[3], op: 0.35 });
  return C.svg();
};
