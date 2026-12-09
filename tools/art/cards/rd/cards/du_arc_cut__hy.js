'use strict';
// Arc Cut (hybrid): the duelist's wide cut drags lightning through the air behind the blade; it cracks into the foe.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_arc_cut', { land: [840, 260] });
  const F = hy.foe(C, 'recoil', { at: [910, 600], h: 520 });
  const pose = { torso: 20, head: -10, upperarm_n: -112, forearm_n: -8, hand_n: 10, upperarm_f: -20, forearm_f: -150, thigh_n: -52, shin_n: 60, thigh_f: 40, cape: -50 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 480], scale: 1.08, rot: 6, hand: 'hand_n' }), tip = R.tip('rapier');
  C.smear([260, 560], tip, 160, 70, { op: 0.5 });
  hy.stream(C, 'lightning', [tip, [(tip[0] + 850) / 2, (tip[1] + 260) / 2 - 20], [850, 260]], 26);
  R.draw();
  hy.hit(C, [850, 260], 130, [1, -0.3], { on: F });
  return C.svg();
};
