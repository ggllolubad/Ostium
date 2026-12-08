'use strict';
// Lunge: "Back foot, front foot, and the blade arrives before the body." The duelist stretched into one line from
// the back heel to the point, low and long, the card tipped into the drive; the point lands in a burst.
const { Card, DK } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('lu', { seed: 53, pal, focus: [1000, 300], rays: 18, core: 1.4 });
  C.streaks({ from: [420, 280], dir: [1, -0.12], n: 14, len: 520, spread: 230, col: pal[3], op: 0.4 });
  const pose = { torso: 35, head: -25, thigh_n: -70, shin_n: 75, thigh_f: 55, shin_f: 5, foot_f: -20, upperarm_n: -66, forearm_n: -4, hand_n: -6, upperarm_f: 125, forearm_f: 35, cape: -38 };
  // a thrust's trail: a pale wedge running along the blade behind the point
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, { at: [330, 440], scale: 1.1, rot: -2 });
  const hand = R0.J('hand_n'), tip = R0.tip('rapier');
  C.fill(`M${hand[0]},${hand[1] - 30}L${tip[0]},${tip[1] - 4}L${tip[0]},${tip[1] + 4}L${hand[0]},${hand[1] + 30}Z`, pal[3], 0.35);
  C.img('/home/claude/ostium/assets/art/rigs/barrow_draugr/full.png', { at: [tip[0] + 150, tip[1] + 150], h: 640, rot: 10, dark: 0.3 });
  rigFig(C, 'duelist', pose, { at: [330, 440], scale: 1.1, rot: -2, filter: 'url(#fig)' });
  const dv = [tip[0] - hand[0], tip[1] - hand[1]], dl = Math.hypot(dv[0], dv[1]);
  C.burst([tip[0] + dv[0] / dl * 60, tip[1] + dv[1] / dl * 60], 95, { dir: [1, -0.1] });
  return C.svg();
};
