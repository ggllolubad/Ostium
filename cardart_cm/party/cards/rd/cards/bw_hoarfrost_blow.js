'use strict';
// Rimed Mace: "The mace hangs on the windward side. It comes off cold." The rimed mace comes down and the blow lands
// in a burst of frost, ice splintering off the impact.
const { Card, DK } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.frost, C = new Card('hf2', { seed: 361, pal, focus: [860, 400], rays: 18, course: 'frost' });
  const pose = { torso: 24, head: 4, upperarm_n: -98, forearm_n: -14, hand_n: 150, thigh_n: -38, shin_n: 42, thigh_f: 34, upperarm_f: 6 };
  const o = { at: [330, 560], scale: 1.25, rot: 6 };
  const R0 = rigFig(new Card('x', { back: false }), 'bulwark', pose, o), head = R0.tip('mace'), hand = R0.J('hand_n');
  C.smear([hand[0] - 40, -120], head, -200, 130);
  rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o));
  C.ef('frost', [head[0] + 70, head[1] + 50], 170, [0.5, 1]);
  return C.svg();
};
