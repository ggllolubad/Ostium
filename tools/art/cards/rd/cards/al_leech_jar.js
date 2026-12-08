'use strict';
// Leeches: "The leeches take the sickness. Then you throw the leeches." The jar flung open mid-air, swollen black
// leeches flying out of it, glistening, each one dripping the sickness it drank.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.toxin, C = new Card('lj', { seed: 391, pal, focus: [700, 280], rays: 20, course: 'toxin' });
  P.at(C, 360, 360, -50, 1.3, C2 => {
    C2.cel(smooth([[-90, -100], [90, -100], [110, 60], [80, 130], [-80, 130], [-110, 60]], true, 0.6), 'rgba(150,170,130,0.55)', { w: 6 });
    C2.fill(smooth([[-100, 20], [100, 20], [100, 120], [-100, 120]]), '#3a4a18', 0.8);
    C2.cel(poly([[-70, -130], [70, -130], [76, -100], [-76, -100]]), '#7a6a50', { w: 5 });
    P.spec(C2, [[-80, -60], [-90, 10], [-76, 90]], 12, 0.6);
  });
  const leech = (x, y, a, s) => P.at(C, x, y, a, s, C2 => { C2.cel(smooth([[-60, 0], [-40, -18], [0, -24], [44, -16], [64, 0], [44, 18], [0, 24], [-40, 18]]), C2.lin('#3a3428', '#0a0806', 100), { w: 4 }); for (let i = -3; i <= 3; i++) C2.line(`M${i * 14},-20Q${i * 14 + 4},0 ${i * 14},20`, { w: 1.6, op: 0.5 }); C2.fill('M-30,-14Q0,-22 34,-12', 'none'); C2.line('M-30,-14Q0,-22 34,-12', { w: 3, col: '#c8d8a0', op: 0.6 }); C2.raw('<circle cx="58" cy="0" r="7" fill="#5a1a14" stroke="#140a06" stroke-width="2"/>'); });
  for (const [x, y, a, s] of [[560, 230, -20, 1.4], [700, 320, 10, 1.7], [640, 120, -50, 1.1], [860, 230, 20, 1.9], [800, 430, 40, 1.3], [980, 340, 5, 2.2]]) { leech(x, y, a, s); C.drops([[x - 20, y + 40 * s, 0.7]], '#8aa83a', { r: 10, dir: [0, 1] }); }
  C.streaks({ from: [700, 300], dir: [1, -0.1], n: 10, len: 300, spread: 200, col: pal[3], op: 0.3 });
  return C.svg();
};
