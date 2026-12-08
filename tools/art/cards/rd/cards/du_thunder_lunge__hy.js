'use strict';
// Thunderbolt: "The schools teach the lunge and the strike as one thing." The duelist lunges and the lightning runs
// down the blade and leaps from the point into the foe.
const { Card, DK } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.lightning, C = new Card('tl', { seed: 331, pal, focus: [960, 280], rays: 20, course: 'lightning' });
  const pose = { torso: 35, head: -25, thigh_n: -70, shin_n: 75, thigh_f: 55, shin_f: 5, foot_f: -20, upperarm_n: -70, forearm_n: -4, hand_n: -6, upperarm_f: 125, forearm_f: 35, cape: -38 };
  const o = { at: [300, 450], scale: 1.08, rot: -4 };
  const R0 = rigFig(new Card('x', { back: false }), 'duelist', pose, o), hand = R0.J('hand_n'), tip = R0.tip('rapier');
  C.streaks({ from: [hand[0] - 100, hand[1]], dir: [1, -0.05], n: 12, len: 460, spread: 200, col: pal[3], op: 0.35 });
  C.img('/home/claude/ostium/assets/art/rigs/drowned_bosun/full.png', { at: [tip[0] + 290, tip[1] + 140], h: 620, rot: 8, dark: 0.3 });
  rigFig(C, 'duelist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  C.efStroke('lightning', [hand, [(hand[0] + tip[0]) / 2, (hand[1] + tip[1]) / 2 - 6], tip, [tip[0] + 120, tip[1] + 10], [tip[0] + 220, tip[1] + 30]], 26);
  C.ef('lightning', [tip[0] + 250, tip[1] + 30], 140, [1, 0]);
  return C.svg();
};
