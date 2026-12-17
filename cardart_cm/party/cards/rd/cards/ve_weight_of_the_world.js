'use strict';
// World's Weight: "She carried the world's courses once. Now I do, and it is heavy." An orb as big as a cart wheel
// bears down on a bowed, hooded figure; the floor cracks under its feet, grit jumps.
const { Card, smooth, poly, capsule, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.power, C = new Card('ww', { seed: 211, pal, focus: [580, 500], rays: 18, core: 1.5 });
  // the weight coming down: streaks above, the floor caving in under it, slabs and grit thrown up
  C.streaks({ from: [580, 140], dir: [0, 1], n: 14, len: 300, spread: 340, col: pal[3], op: 0.35 });
  C.fill('M0,500L1120,486L1120,612L0,612Z', '#1e1206');
  for (const [dx, dy] of [[-420, 40], [-260, 110], [-80, 120], [120, 116], [300, 100], [460, 30]]) C.line(`M580,505L${580 + dx * 0.5},${520 + dy * 0.5}L${580 + dx},${520 + dy}`, { w: 7, col: '#ffcf6a', op: 0.9 });
  for (const [x, y, a, s] of [[300, 470, -30, 1], [860, 460, 26, 1.1], [220, 420, -50, 0.7], [960, 410, 44, 0.6]]) P.at(C, x, y, a, s, C2 => C2.cel(poly([[-40, -16], [40, -20], [46, 14], [-36, 20]]), '#4a3418', { w: 5 }));
  P.burstFlecks(C, [580, 500], 22, '#c8a060', 300);
  P.at(C, 580, 290, -16, 0.86, C2 => {
    C2.cel('M-250,0a250,250 0 1,0 500,0a250,250 0 1,0 -500,0', C2.rad('#fff0b0', '#7a5410', 0.35, 0.3, 0.8), { w: 8, rim: [-8, 6], shadow: 'M-260,60a260,200 0 0,0 520,0L260,300L-260,300Z' });
    for (const d of ['M-250,0A250,70 0 0,0 250,0', 'M0,-250A80,250 0 0,1 0,250']) { C2.line(d, { w: 38 }); C2.line(d, { w: 28, col: '#c89a30' }); C2.line(d, { w: 6, col: '#ffe8a0', op: 0.7 }); }
    for (const [x, y, c] of [[-150, 56, '#a02020'], [150, 56, '#2050a0'], [60, -150, '#208040'], [62, 150, '#a02020'], [0, 70, '#2050a0']]) C2.raw(`<circle cx="${x}" cy="${y}" r="16" fill="${c}" stroke="#140a06" stroke-width="4"/><circle cx="${x - 5}" cy="${y - 5}" r="5" fill="#fff" opacity="0.7"/>`);
    C2.cel(poly([[-16, -330], [16, -330], [16, -250], [-16, -250]]), '#c89a30', { w: 5 }); C2.cel(poly([[-56, -300], [56, -300], [56, -276], [-56, -276]]), '#c89a30', { w: 5 });
    P.spec(C2, [[-170, -120], [-120, -180], [-40, -215]], 16, 0.7);
  });
  C.raw('<ellipse cx="580" cy="508" rx="250" ry="26" fill="#fff4c0" opacity="0.5" style="mix-blend-mode:screen"/>');
  return C.svg();
};
