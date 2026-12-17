'use strict';
// Coffin Nail (hybrid): the hexweaver drives the pin through the poppet like a nail; beyond, the foe doubles over.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('hasten_the_end', { land: [620, 300] }), pal = C.pal;
  const F = hy.foe(C, 'doubled', { at: [900, 600], h: 520 });
  const pose = { torso: 12, head: 8, upperarm_n: 0, forearm_n: -10, upperarm_f: 40, forearm_f: -30, thigh_n: -40, shin_n: 40, thigh_f: 34 };
  const R = hy.heroProbe(C, 'hexweaver', pose, { at: [330, 490], scale: 1.12, rot: 4, hand: 'hand_n' }), pin = R.tip('pin'), doll = R.J('hand_f');
  R.draw();
  hy.hit(C, [900, 380], 130, [1, 0.3], { on: F });
  return C.svg();
};
