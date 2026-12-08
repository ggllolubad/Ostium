'use strict';
// Lancet: "A barber's first lesson: a small blade in the right place." Close on two fingers pinching the tiny blade
// at the end of a flick; one bright line of red opens across the dark, a drop flies off the point.
const { Card, smooth, poly, capsule, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.attack, C = new Card('ln', { seed: 233, pal, focus: [780, 220], rays: 24, core: 0.9 });
  // the cut: a hairline of light across the card, red at its heart
  C.raw('<path d="M160,500Q600,260 1080,120" stroke="#fff6e0" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M200,480Q600,262 1060,128" stroke="#d01e14" stroke-width="4" fill="none"/>');
  // the hand from the lower left: fingers pinching the lancet, the little finger crooked
  const SK = '#c48a62';
  P.at(C, 470, 420, -28, 1.7, C2 => {
    C2.cel(capsule([-260, 120], [-40, 20], 80, 62), C2.lin('#e8e0d4', '#8a8478', 100), { w: 5 });   // the cuff and sleeve
    for (let i = 0; i < 4; i++) C2.cel(poly([[-220 + i * 50, 60 - i * 22], [-200 + i * 50, 50 - i * 22], [-170 + i * 50, 140 - i * 22], [-190 + i * 50, 150 - i * 22]]), '#c41e1e', { w: 3, tone: 0 });   // the barber's stripes
    C2.cel(smooth([[-50, -30], [40, -50], [80, -20], [70, 40], [0, 60], [-60, 40]]), SK, { w: 5, shadow: poly([[-80, 20], [100, 0], [100, 80], [-80, 80]]) });
    C2.cel(capsule([40, -40], [130, -70], 15, 12), SK, { w: 4.5 });   // forefinger, out along the blade
    C2.cel(capsule([50, -10], [120, -40], 15, 12), SK, { w: 4.5 });   // thumb, pinching
    C2.cel(capsule([60, 20], [110, 34], 14, 11), SK, { w: 4.5 }); C2.cel(capsule([50, 44], [96, 60], 13, 10), SK, { w: 4.5 }); C2.cel(capsule([40, 60], [70, 90], 11, 9), SK, { w: 4 });
    C2.cel('M118,-60L250,-110L262,-108L250,-96L120,-44Z', C2.lin('#ffffff', '#7a8088', 90), { w: 3.5, tone: 0 });   // the lancet's leaf blade
    C2.line('M126,-52L246,-102', { w: 1.5, col: '#fff' });
    C2.fill('M200,-90L250,-108L262,-108L250,-98L206,-80Z', '#a01810', 0.9);
  });
  C.drops([[930, 150, 1.4], [990, 120, 0.8], [1030, 100, 0.5]], '#c41e14', { r: 14, dir: [1, -0.4] });
  C.glow(900, 160, 120, '#fff2d0', 0.7);
  return C.svg();
};
