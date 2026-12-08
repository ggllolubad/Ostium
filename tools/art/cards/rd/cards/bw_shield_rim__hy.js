'use strict';
// Shield Rim: "Meet the blow with the edge, not the face." The bulwark drives the door edge-first up into a ghoul's
// jaw; the jaw cracks back, teeth fly.
const { Card, smooth, poly, DK } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
const ghoul = require('./_ghoul');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('sr', { seed: 31, pal, focus: [820, 230], rays: 18, core: 1.3 });
  const pose = { torso: 22, head: -4, upperarm_f: -38, forearm_f: -16, upperarm_n: 10, forearm_n: -20, thigh_n: -42, shin_n: 44, thigh_f: 36 };
  const o = { at: [330, 540], scale: 1.2, rot: -2 };
  const R0 = rigFig(new Card('x', { back: false }), 'bulwark', pose, o), edge = R0.most('door', [0.8, -0.6]);
  C.streaks({ from: [edge[0] - 150, edge[1] + 60], dir: [1, -0.5], n: 12, len: 460, spread: 200, col: pal[3], op: 0.4 });
  C.img('/home/claude/ostium/assets/art/rigs/bog_body/full.png', { at: [edge[0] + 170, edge[1] + 170], h: 700, rot: 22, dark: 0.25 });
  C.burst([edge[0] + 30, edge[1]], 140, { dir: [1, -0.4] });
  rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o));
  for (const [x, y, a] of [[edge[0] + 200, edge[1] - 140, 30], [edge[0] + 260, edge[1] - 60, -20], [edge[0] + 220, edge[1] + 40, 60], [edge[0] + 300, edge[1] - 120, 80]]) P.at(C, x, y, a, 1, C2 => C2.raw(`<path d="M-7,-10L7,-10L5,10L-5,12Z" fill="#ece4cc" stroke="#140a06" stroke-width="2.5"/>`));
  return C.svg();
};
