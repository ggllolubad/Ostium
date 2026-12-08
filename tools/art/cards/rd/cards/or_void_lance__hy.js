'use strict';
// Void Lance: "The void answers every course you have left in it." The oracle thrusts her open hand and a lance of
// nothing leaves it; where it lands the air is bored through.
const { Card, DK } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('vl', { seed: 341, pal, focus: [900, 280], rays: 20, course: 'void' });
  const pose = { torso: 16, head: -8, upperarm_f: -84, forearm_f: -6, hand_f: -10, upperarm_n: 40, forearm_n: -30, thigh_n: -34, shin_n: 34, thigh_f: 30 };
  const o = { at: [300, 470], scale: 1.1, rot: -2, hide: ['hourglass', 'robe_front'] };
  const R0 = rigFig(new Card('x', { back: false }), 'oracle', pose, o), hand = R0.J('hand_f');
  C.img('/home/claude/ostium/assets/art/rigs/fen_hag/full.png', { at: [930, 380], h: 600, rot: 6, dark: 0.35 });
  rigFig(C, 'oracle', pose, Object.assign({ filter: 'url(#fig)' }, o));
  const end = [900, hand[1] + 10];
  C.efStroke('void', [[hand[0] + 30, hand[1]], [(hand[0] + end[0]) / 2, hand[1] - 10], end], 46);
  C.ef('void', end, 150, [1, 0]);
  return C.svg();
};
