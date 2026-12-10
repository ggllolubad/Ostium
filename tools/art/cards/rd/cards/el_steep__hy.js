'use strict';
// Dye Vat (hybrid): an open dyer's vat, wide and squat, oak and iron, no legs and no fire (not the Alchemist's
// cauldron). A length of cloth is lifted out of it on a stick, darker in bands toward the bottom where it has gone in
// again and again, dripping back into the dye.
const hy = require('../hy');
const E = require('../elem');
const { DK } = require('../kit');
const T = require('../scene3');
// attuned: the dye is the hero's course (water by default; render_all draws the course variants through this file)
module.exports = course => {
  const C = hy.card('el_steep', { land: [640, 300], course }), pal = C.pal, c = E.col(C.course), M = (a, b, t) => DK.mix(a, b, t);
  C.fill('M0,530L1120,516L1120,612L0,612Z', '#140e0a');
  const V = T.vat(C, [500, 330], 540, { dye: M(c.outer, c.ink, 0.45), depth: 0.36 });
  T.dyedCloth(C, [400, 330], [900, 70], { len: 200, bands: [M(c.mid, '#e8e0cc', 0.45), c.mid, c.outer, M(c.outer, c.ink, 0.5)] });
  return C.svg();
};
module.exports.courses = true;
