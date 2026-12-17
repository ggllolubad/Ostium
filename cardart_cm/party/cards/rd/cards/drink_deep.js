'use strict';
// Drink Deep: "Fen water, blood, it all goes down the same." The hexweaver throws her head back and drinks; the
// poison is pulled out of the foe in a green rope that pours into her cup.
const { Card, smooth, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.toxin, C = new Card('dd', { seed: 139, pal, focus: [600, 200], rays: 20, core: 1.1 });
  const pose = { torso: -14, head: -36, upperarm_n: -108, forearm_n: -96, hand_n: -20, upperarm_f: 16, thigh_n: -16, shin_n: 18, thigh_f: 22 };
  const o = { at: [420, 520], scale: 1.15, rot: -4 };
  const R0 = rigFig(new Card('x', { back: false }), 'hexweaver', pose, Object.assign({ hide: ['poppet', 'pin'] }, o)), cup = R0.most('hand_n', [0.3, -1]);
  // the foe on the right, sagging as the green is drawn out of it
  P.at(C, 1000, 360, -14, 1.0, C2 => { const D = '#0e1606', st = `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.6"`;
    C2.fill(smooth([[-70, 300], [-66, 100], [-30, -10], [40, -10], [70, 100], [60, 300]]), D, 1, st);
    C2.fill(smooth([[-30, -10], [-40, -90], [0, -110], [40, -86], [30, -10]]), D, 1, st); });
  // the rope of green: from the foe's chest, arching up and pouring into the cup, beads breaking off it
  const s0 = [990, 380], c1 = [820, 80], c2 = [cup[0] + 140, cup[1] - 160];
  const path = `M${s0[0]},${s0[1]}C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${f(cup[0] + 20)},${f(cup[1] - 20)}`;
  C.line(path, { w: 46, col: '#0c1404' }); C.line(path, { w: 36, col: '#5a8a18' }); C.line(path, { w: 16, col: '#c8f060' }); C.line(path, { w: 5, col: '#f4ffc0' });
  for (const [x, y, r] of [[880, 200, 1], [760, 140, 0.8], [940, 280, 0.7], [700, 110, 0.6]]) C.drops([[x, y, r]], '#8ac02a', { r: 14, dir: [-1, 0.2] });
  rigFig(C, 'hexweaver', pose, Object.assign({ hide: ['poppet', 'pin'], filter: 'url(#fig)' }, o));
  return C.svg();
};
