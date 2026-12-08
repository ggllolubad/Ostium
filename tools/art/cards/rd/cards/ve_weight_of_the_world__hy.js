'use strict';
// World's Weight (hybrid): the game's orb model slamming down, the floor caving in under it, slabs and grit thrown up.
const { Card, poly, DK } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.power, C = new Card('wwh', { seed: 211, pal, focus: [580, 500], rays: 18 });
  C.streaks({ from: [580, 140], dir: [0, 1], n: 14, len: 300, spread: 340, col: pal[3], op: 0.35 });
  C.fill('M0,500L1120,486L1120,612L0,612Z', '#1e1206');
  for (const [dx, dy] of [[-420, 40], [-260, 110], [-80, 120], [120, 116], [300, 100], [460, 30]]) C.line(`M580,505L${580 + dx * 0.5},${520 + dy * 0.5}L${580 + dx},${520 + dy}`, { w: 7, col: '#ffcf6a', op: 0.9 });
  for (const [x, y, a, s] of [[300, 470, -30, 1], [860, 460, 26, 1.1], [220, 420, -50, 0.7], [960, 410, 44, 0.6]]) P.at(C, x, y, a, s, C2 => C2.cel(poly([[-40, -16], [40, -20], [46, 14], [-36, 20]]), '#4a3418', { w: 5 }));
  P.burstFlecks(C, [580, 500], 22, '#c8a060', 300);
  C.img('/home/claude/ostium/build/emblem2/_objcut/ve_weight_of_the_world.png', { at: [580, 260], h: 520, rot: -14, filter: 'url(#fig)' });
  C.raw('<ellipse cx="580" cy="508" rx="250" ry="26" fill="#fff4c0" opacity="0.5" style="mix-blend-mode:screen"/>');
  return C.svg();
};
