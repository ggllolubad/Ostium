'use strict';
// Pillar (hybrid, PROPOSAL MOCK-UP for Change 4): the bulwark plants himself upright with the door up and calls them
// on: every foe on the field has turned to him. The nearest brings its cleaver down on the door's top edge, a second
// raises its blade behind it, a third further back has turned its hood to him; all their eyes are on him. Cast low
// across the floor, his shadow stands as tall as a pillar.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('bw_hold_the_line', { land: [640, 240] });
  const pose = { torso: -4, head: -6, thigh_n: -22, shin_n: 24, thigh_f: 20, shin_f: 8, upperarm_f: -14, forearm_f: -6, upperarm_n: -30, forearm_n: -40, hand_n: 40 };
  const R = hy.heroProbe(C, 'bulwark', pose, { at: [340, 640], scale: 1.05, rot: -2 }), edge = R.most('door', [0.4, -1]);
  // the far foe, then the one raising its blade, then the near one chopping onto the door
  hy.foe(C, 'stand', { at: [1040, 560], h: 380, back: true });
  hy.foe(C, 'raise', { at: [930, 590], h: 440, back: true });
  hy.foeAt(C, 'hack', 'blade', [edge[0] + 8, edge[1] - 4], { h: 540 });
  // his shadow thrown long across the floor behind him, tall as a column
  C.raw(`<path d="M260,612L40,612L0,160L110,150Z" fill="#000" opacity="0.28" filter="url(#soft2)"/>`);
  R.draw();
  hy.hit(C, [edge[0], edge[1] + 6], 110, [-1, 0.6]);
  return C.svg();
};
