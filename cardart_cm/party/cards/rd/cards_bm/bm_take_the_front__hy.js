'use strict';
// Take the Front (bm-f, 2026-12-22). A wattle fence across a field in fog, one gap in it. The pursuivant has shot his bolt and goes back in through the gap -> in the same moment the billman has come out past him, bill first -> there is clear light between the two.
// Anchor: him coming out of the gap. Light: the sun in the fog, right. Layers: field -> pursuivant -> fence -> fog -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_take_the_front', { land: [760, 220] }), lit = '#fff6dc'; B3.fogField(C, {});
  BM.shade(C, 290, 556, 100, 0.45); { const Z = require('../parts_pv3'), R = Z.him(C, { torso: 10, head: 4 }, { at: [286, 366], scale: 0.76, mirror: true }, { n: [246, 330], f: [206, 350], feet: { n: [352, 540], f: [226, 548] } }, { lit, dx: 5 }); R.put(); }
  const wd = { snow: false, col: '#7a5a3c', lite: '#f0dcb4', dark: '#1c120a' }; BM.hurdle(C, [-30, 560], [214, 566], 150, { ...wd, seed: 3, n: 7 }); BM.hurdle(C, [840, 552], [1150, 544], 150, { ...wd, seed: 6, n: 8 });
  B3.fogBank(C, [[120, 590, 260, 40, 0.5], [980, 580, 260, 36, 0.45]]); BM.shade(C, 710, 602, 190);
  const b = BM.bill(C, [508, 326], [1104, 196], { side: 1, k: 1.0, hk: 1.45 }), P = BM.man(C, { at: [690, 398], scale: 1.0, pose: { torso: 14, head: -6 }, feet: { n: [566, 590], f: [842, 606] }, bill: b, n: 0.17, f: 0.6, lit, dx: 5, noBill: true, el: { n: 1 } }); P.putWith(b); return C.svg(); };
