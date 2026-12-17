'use strict';
// Shield Rim (hybrid): the bulwark drives the door's edge up under a foe's hood; the head snaps back, teeth fly.
const hy = require('../hy');
const P = require('../parts');
module.exports = () => {
  const C = hy.card('bw_shield_rim', { land: [820, 230] }), pal = C.pal;
  const pose = { torso: 22, head: -4, upperarm_f: -38, forearm_f: -16, upperarm_n: 10, forearm_n: -20, thigh_n: -42, shin_n: 44, thigh_f: 36 };
  const R0 = hy.heroProbe(C, 'bulwark', pose, { at: [330, 540], scale: 1.2, rot: 2 }), edge = R0.most('door', [0.8, -0.6]);
  C.streaks({ from: [edge[0] - 150, edge[1] + 60], dir: [1, -0.5], n: 12, len: 460, spread: 200, col: pal[3], op: 0.4 });
  hy.foe(C, 'recoil', { at: [Math.min(940, edge[0] + 150), 610], h: 500 });
  hy.hit(C, [edge[0] + 30, edge[1]], 140, [1, -0.4]);
  R0.draw();
  for (const [x, y, a] of [[edge[0] + 200, edge[1] - 140, 30], [edge[0] + 260, edge[1] - 60, -20], [edge[0] + 220, edge[1] + 40, 60], [edge[0] + 300, edge[1] - 120, 80]]) P.at(C, x, y, a, 1, C2 => C2.raw(`<path d="M-7,-10L7,-10L5,10L-5,12Z" fill="#ece4cc" stroke="#140a06" stroke-width="2.5"/>`));
  return C.svg();
};
