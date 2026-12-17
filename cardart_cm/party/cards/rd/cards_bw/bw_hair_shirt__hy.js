'use strict';
// Hair Shirt. Chain: the hair shirt hangs from its peg, ready to be worn under the plate -> burrs and thorns are worked
// into its weave, points inward -> where it has been worn they have drawn blood: spots inside the collar and down the
// front (Lose HP), and the thorns stand out of it (Thorns).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_hair_shirt', { land: [560, 220] });
  const id = 'bw_hair_shirt', at = [560, 340], h = 500, col = P.objFr(id, at, h, 0, [0.46, 0.05]);
  C.raw(`<rect x="0" y="0" width="1120" height="612" fill="#000" opacity="0.18"/>`);
  C.raw(`<path d="M${f(col[0])},${f(col[1] - 6)}L${f(col[0] - 60)},${f(col[1] + 40)}M${f(col[0])},${f(col[1] - 6)}L${f(col[0] + 60)},${f(col[1] + 40)}" stroke="#6a4a2c" stroke-width="5"/>`);
  K.obj(C, id, { at, h });
  P.peg(C, [col[0], col[1] - 8], 1.3);
  // burrs and thorns worked through it, and the blood where they bit
  const KK = require('../../card_kit');
  for (const q of [[0.3, 0.3], [0.62, 0.34], [0.45, 0.5], [0.25, 0.62], [0.7, 0.6], [0.5, 0.75], [0.36, 0.86], [0.64, 0.84]]) { const p = P.objFr(id, at, h, 0, q), a = C.r() * 360;
    P.at(C, p, a, 0.9, C2 => { C2.cel(smooth([[-12, -4], [12, -6], [14, 4], [-12, 6]], true, 0.6), '#5a4020', { w: 2.5, tone: 0 }); for (let k = 0; k < 5; k++) { const b = k / 5 * 6.28; C2.line(`M0,0L${f(Math.cos(b) * 20)},${f(Math.sin(b) * 20)}`, { w: 2.2, col: '#2a1a0c' }); } }); }
  for (const [q, r, run] of [[[0.44, 0.11], 9, 30], [[0.53, 0.13], 7, 22], [[0.47, 0.23], 8, 40], [[0.4, 0.41], 6, 26], [[0.57, 0.55], 7, 34]]) P.blood(C, P.objFr(id, at, h, 0, q), r, { runs: 1, run, fleck: 2 });
  return C.svg();
};
