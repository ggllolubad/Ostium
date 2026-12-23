'use strict';
// Interpose (batch bw-A, 2026-12-22). The upper gallery of a great library. A foe at its far end has thrown a spear at the elementalist -> he has stepped in between, one fist on the grip of his door, the other hand held back to keep them where they are ->
// the spear stands in the door: its shaft on that side, its point through the planks on this, beside his helm. Anchor: the point. Layers: hall, window, balustrade -> foe -> elementalist -> shaft -> him -> door -> point -> his forearm and fist.
const K = require('../r2kit'), A = require('../parts_al'), BM = require('../parts_bm'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_interpose', { land: [600, 150] }), L = [650, 160], lit = '#ffe4ac'; Z.libraryGallery(C, { win: [600, 780, 16, 330] });
  const F = Y.foe(C, [[70, 580], [70, 494], [80, 412], [100, 342], [114, 308]], 0.8, 1, { L, lit, eyes: 'open', seed: 6, head: 10, rimW: 3.6 }); F.arm([118, 372], [176, 414], [250, 356], 'open'); F.arm([64, 388], [-6, 420], [-10, 350], 'fist');
  const pt = [580, 140], bt = [214, 110]; PV.streak(C, [20, 94], [208, 110], 12, { col: '#fff0cc', op: 0.6 }); Z.spear(C, bt, pt, { w: 13, hl: 92, hw: 18 });
  // the elementalist, upright, close in behind him and partly covered by him
  Z.soft(C, 930, 594, 70, 9, 0.5); const e = A.fig(C, { torso: -10, head: -8, thigh_n: 8, thigh_f: -8 }, { cls: 'elementalist', at: [950, 384], scale: 0.81, mirror: true, hide: ['sign'] }, { n: [910, 322], f: [898, 282] }); BM.litUp(C, () => e.draw(), { dx: 5, dy: 4, rim: '#fff0c0', k: 1.42, sat: 1.15 });
  const o = { at: [788, 350], scale: 0.95, mirror: true, feet: { n: [888, 556], f: [682, 558] } }, R = W.him(C, { torso: 8, head: -4 }, o, { n: { to: [906, 292], open: true, spread: 0.5, len: 1.3, bend: -1 }, f: { to: [514, 214], len: 1.42, bend: 1, grip: -84 } });
  R.shadow(600); R.draw();
  Z.hisDoor(C, [[428, 62], [528, 80], [528, 566], [428, 594]], { edge: 'l', th: [-24, -8], back: true, lx: 1 }); OE.strapGrip(C, [506, 214], 90, 1.3, { len: 124 }); const u = [(pt[0] - bt[0]), (pt[1] - bt[1])], a = Math.atan2(u[1], u[0]) * 57.3, h = [502, 133.6];
  Z.splitOut(C, h, a, 28); C.raw(`<defs><clipPath id="spx"><rect x="${h[0] - 4}" y="0" width="400" height="612"/></clipPath></defs><g clip-path="url(#spx)">`); Z.spear(C, bt, pt, { w: 13, hl: 92, hw: 18 }); C.raw('</g>'); Z.splitOut(C, h, a, 26, { part: 'front' });
  R.top('f', ['upper', 'fore', 'hand'], true); R.only(['head', 'torso'], true); R.top('n', null, true);
  return C.svg();
};
