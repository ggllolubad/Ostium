'use strict';
// Frost Phial: "Packed in snow from the Icebound Fleet. Frost blooms on the glass." The phial shatters in mid-air and
// the cold blooms out of it: a burst of rime and splinters, the glass flying.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.frost, C = new Card('fp', { seed: 381, pal, focus: [600, 300], rays: 20, course: 'frost' });
  C.ef('frost', [620, 320], 230, [1, 0.1]);
  // the phial in two halves flying apart, frost crusted on the glass
  for (const [x, y, a, top] of [[470, 250, -40, true], [760, 380, 30, false]]) P.at(C, x, y, a, 1.25, C2 => {
    const G = C2.lin('#e0f2ff', '#4a7a9a', 120);
    if (top) { C2.cel(poly([[-30, -100], [30, -100], [36, -40], [60, 0], [20, 20], [-10, 0], [-50, 10], [-36, -40]]), G, { w: 4 }); C2.cel(poly([[-16, -130], [16, -130], [14, -100], [-14, -100]]), '#8a6a4a', { w: 4 }); }
    else C2.cel(poly([[-60, -20], [-20, 0], [10, -20], [50, -10], [60, 60], [30, 100], [-30, 100], [-60, 60]]), G, { w: 4 });
    C2.fill('M-40,-10L-30,20L-10,0L10,30L30,10L40,40', 'none'); C2.line('M-40,-10L-30,20L-10,0L10,30L30,10L40,40', { w: 3, col: '#ffffff', op: 0.8 });
    P.spec(C2, [[-40, -60], [-46, -20], [-40, 20]], 8, 0.7); });
  for (let i = 0; i < 10; i++) { const a = C.r() * Math.PI * 2, d = 200 + C.r() * 200; P.at(C, 620 + Math.cos(a) * d, 320 + Math.sin(a) * d * 0.7, a * 57, 0.6 + C.r() * 0.6, C2 => C2.cel(poly([[-14, -6], [18, -2], [10, 8], [-12, 6]]), 'rgba(220,240,255,0.8)', { w: 2.5 })); }
  return C.svg();
};
