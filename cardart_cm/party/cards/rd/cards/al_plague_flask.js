'use strict';
// Plague Flask: "Corked with wax, sealed with pitch, labelled with a skull for the careless." The flask breaks on
// the floor among the foes' feet; the glass flies and a green plague fume bursts up and rolls out sideways.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.toxin, C = new Card('pf', { seed: 431, pal, focus: [560, 360], rays: 20, course: 'toxin' });
  C.fill('M0,480L1120,470L1120,612L0,612Z', '#0e1208');
  for (const [x, s] of [[170, 1.0], [960, 1.1], [1080, 0.9]]) P.at(C, x, 480, 0, s, C2 => { const D = '#0a1004'; C2.fill(smooth([[-60, 0], [-56, -160], [-30, -240], [30, -240], [56, -160], [60, 0]]), D, 1, `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.5"`); C2.fill(smooth([[-34, -240], [-36, -310], [0, -334], [36, -310], [34, -240]]), D); });
  C.ef('toxin', [560, 400], 240, [1, -0.2]);
  // the shards: the bottle's neck with its wax seal, pieces of glass, the skull label torn
  P.at(C, 420, 300, -60, 1.1, C2 => { C2.cel(poly([[-18, -70], [18, -70], [22, 10], [40, 30], [-10, 40], [-30, 20]]), 'rgba(150,180,120,0.7)', { w: 4 }); C2.cel(smooth([[-22, -96], [22, -96], [24, -70], [-24, -70]]), '#7a1a14', { w: 4 }); });
  P.at(C, 700, 290, 30, 1, C2 => { C2.cel(poly([[-40, -30], [30, -40], [50, 20], [-10, 40]]), '#d8ccaa', { w: 3.5 }); C2.raw('<circle cx="4" cy="-6" r="12" fill="none" stroke="#3a2a1a" stroke-width="3"/><path d="M-4,-8h3M8,-8h3M0,4h8" stroke="#3a2a1a" stroke-width="2.5"/>'); });
  for (let i = 0; i < 14; i++) { const a = -Math.PI + C.r() * Math.PI, d = 120 + C.r() * 260; P.at(C, 560 + Math.cos(a) * d * 1.2, 400 + Math.sin(a) * d * 0.7, C.r() * 360, 0.5 + C.r() * 0.7, C2 => C2.cel(poly([[-14, -8], [16, -4], [8, 10], [-10, 8]]), 'rgba(170,200,140,0.75)', { w: 2.5 })); }
  return C.svg();
};
