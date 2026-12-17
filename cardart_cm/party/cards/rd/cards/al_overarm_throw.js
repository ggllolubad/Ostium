'use strict';
// Overarm Throw: "A foe dragged into the open is a foe in range." The alchemist at the end of the throw, his arm
// whipped over; the flask spins away trailing liquid, the foe beyond already in its line.
const { Card, smooth, poly, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('ot', { seed: 321, pal, focus: [880, 260], rays: 18 });
  P.at(C, 1010, 360, -6, 0.95, C2 => { const D = '#240806'; C2.fill(smooth([[-60, 300], [-66, 100], [-30, -10], [40, -10], [70, 100], [60, 300]]), D); C2.fill(smooth([[-30, -10], [-36, -90], [0, -110], [40, -86], [30, -10]]), D); C2.raw(`<circle cx="-6" cy="-62" r="4" fill="${pal[3]}"/><circle cx="16" cy="-64" r="4" fill="${pal[3]}"/>`); });
  const pose = { torso: 32, head: 12, upperarm_n: -150, forearm_n: -70, hand_n: -30, upperarm_f: 70, forearm_f: -20, thigh_n: -50, shin_n: 50, thigh_f: 44, shin_f: 4 };
  const o = { at: [330, 510], scale: 1.12, rot: 6, hide: ['flask'] };
  const R0 = rigFig(new Card('x', { back: false }), 'alchemist', pose, o), hand = R0.J('hand_n');
  C.smear([hand[0] - 260, hand[1] - 200], [hand[0] + 30, hand[1] + 10], 140, 90);
  rigFig(C, 'alchemist', pose, Object.assign({ filter: 'url(#fig)' }, o));
  // the flask spinning away with a spiral of liquid behind it
  const fp = [760, 210];
  let d = ''; for (let t = 0; t <= 1.0001; t += 0.02) { const x = hand[0] + 40 + (fp[0] - hand[0] - 40) * t, y = hand[1] + (fp[1] - hand[1]) * t - Math.sin(t * Math.PI) * 60 + Math.sin(t * 14) * 14 * t; d += (d ? 'L' : 'M') + f(x) + ',' + f(y); }
  C.line(d, { w: 12, col: '#140a06' }); C.line(d, { w: 7, col: '#a8c838' });
  C.drops([[fp[0] - 60, fp[1] + 30, 0.8], [fp[0] - 110, fp[1] + 10, 0.6], [fp[0] - 40, fp[1] - 30, 0.6]], '#a8c838', { r: 10, dir: [1, -0.3] });
  P.at(C, fp[0], fp[1], 58, 1.15, C2 => { C2.cel(smooth([[-34, -10], [34, -10], [48, 40], [30, 80], [-30, 80], [-48, 40]], true, 0.7), C2.lin('#c8e070', '#3a5010', 120), { w: 5 }); C2.cel(poly([[-14, -46], [14, -46], [16, -10], [-16, -10]]), '#9ab060', { w: 4 }); C2.cel(poly([[-16, -62], [16, -62], [14, -46], [-14, -46]]), '#8a5a30', { w: 4 }); P.spec(C2, [[-30, 0], [-36, 40], [-26, 70]], 8, 0.6); });
  C.streaks({ from: fp, dir: [1, -0.2], n: 6, len: 200, spread: 50, col: pal[3], op: 0.4 });
  return C.svg();
};
