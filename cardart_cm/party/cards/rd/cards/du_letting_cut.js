'use strict';
// Letting Cut: "Someone else opened the door. The barber only widens it." The duelist whips the dagger up and through
// in a backhand; a ribbon of red follows the edge and breaks into drops.
const { Card, DK } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('lc', { seed: 83, pal, focus: [760, 180], rays: 18, core: 1.2 });
  const pose = { torso: 16, head: -14, upperarm_n: -128, forearm_n: -18, hand_n: -26, upperarm_f: 60, forearm_f: 30, thigh_n: -40, shin_n: 44, thigh_f: 34, cape: -30 };
  const o = { at: [330, 560], scale: 1.0, rot: -8 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, o), tip = R0.tip('rapier');
  C.smear([tip[0] + 330, tip[1] + 400], [tip[0], tip[1] + 10], 170, 90, { col: '#7a0e0a', core: '#d0281c', op: 1 });
  rigFig(C, 'duelist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  C.drops([[tip[0] + 60, tip[1] - 30, 1.3], [tip[0] + 110, tip[1] + 20, 1], [tip[0] + 140, tip[1] - 50, 0.8], [tip[0] + 170, tip[1] + 60, 0.7], [tip[0] + 40, tip[1] - 90, 0.9], [tip[0] + 200, tip[1] - 10, 0.6]], '#c41e14', { r: 12, dir: [1, -0.3] });
  return C.svg();
};
