'use strict';
// Riverman's Habit (bm-e, 2026-12-22). A river between alders with the sun just up. He has washed the bill -> stands on the stones at the edge, the bill leaning in the crook of his arm -> wrings the cloth out in both fists well in front of his breast -> the drops fall one by one through the low sun into the river, and rings run out where they land.
// Anchor: the twisted cloth and its lit drops. Light: the sun, low left. Layers: river, sun -> rings -> stones -> him -> bill -> near arm -> cloth -> fists -> drops.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_rivermans_habit', { land: [600, 330] }), lit = '#ffe0a8'; require('../parts_pv3').riverFord(C, {}); B3.tint(C, '#ff9c50', 0.16); PV.halo(C, [330, 120], 520, 0.95, '#ffd898'); PV.halo(C, [330, 330], 380, 0.55, '#ffdca0'); C.raw('<ellipse cx="560" cy="216" rx="760" ry="24" fill="#f0dcb0" opacity="0.42" filter="url(#soft)"/>');
  B2.rings(C, [[622, 556, 92], [574, 588, 54], [668, 582, 48]]);
  B3.riverStones(C, [[1080, 520, 90, 40], [800, 566, 74, 30], [960, 548, 96, 40], [1090, 596, 110, 44], [742, 612, 60, 24, '#5c5a54'], [900, 616, 130, 46, '#6e685e']]);
  const b = BM.bill(C, [930, 604], [912, 10], { side: 1, k: 0.86, hk: 1.35, clean: true, shine: true }), p = [716, 272], q = [606, 262];
  const P = BM.man(C, { at: [890, 330], scale: 0.92, mirror: true, pose: { torso: 2, head: 14 }, feet: { n: [926, 558], f: [838, 560] }, bill: b, n: p, f: q, gripA: { n: 184, f: 184 }, lit, dx: -6, noBill: true, el: { n: -1, f: -1 } }); P.put(); b.put(); P.over(['arm_n', 'spaulder']);
  const m = B3.wrung(C, p, q, 52, { sag: 12, seed: 4, col: '#b4a684', dark: '#4a3c28', ends: [66, 74] }); P.over(['fist_f', 'fist_n']);
  B3.litDrops(C, [[m[0], m[1] + 40, 12], [m[0] - 24, m[1] + 74, 9], [m[0] + 14, m[1] + 112, 13], [m[0] - 10, m[1] + 160, 10], [m[0] + 24, m[1] + 190, 8], [m[0] - 28, m[1] + 208, 11]], { col: '#ffe4ac', lite: '#ffffff' }); return C.svg(); };
