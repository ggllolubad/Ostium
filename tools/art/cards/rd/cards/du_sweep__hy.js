'use strict';
// Sweep (hybrid): the duelist at the end of a wide cut, the blade's arc a crescent across the card, two foes cut along
// it, the near one doubling over.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_sweep', { land: [860, 300] });
  hy.foe(C, 'stand', { at: [1010, 560], h: 470, back: true });
  hy.foe(C, 'doubled', { at: [800, 590], h: 520 });
  const pose = { torso: 20, head: -10, upperarm_n: -92, forearm_n: -8, hand_n: 10, upperarm_f: 100, forearm_f: 40, thigh_n: -52, shin_n: 60, thigh_f: 46, cape: -50 };
  C.smear([40, 520], [1120, 300], 200, 90);
  for (const [x, y] of [[790, 380], [990, 350]]) { C.raw(`<path d="M${x - 90},${y + 14}L${x + 90},${y - 14}" stroke="#fff6e0" stroke-width="8" stroke-linecap="round"/>`); C.drops([[x + 40, y - 40, 1], [x + 70, y - 10, 0.8], [x + 20, y - 70, 0.7]], '#b01e14', { r: 9, dir: [1, -0.3] }); }
  hy.hero(C, 'duelist', pose, { at: [300, 470], scale: 1.08, rot: 6, hand: 'hand_n' });
  return C.svg();
};
