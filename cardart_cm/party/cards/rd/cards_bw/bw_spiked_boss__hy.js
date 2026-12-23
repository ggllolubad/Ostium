'use strict';
// Spiked Boss (batch bw-A, 2026-12-22). An inn yard at lamp-lighting, seen from the side, the foe's shield turned a little so its inner boards show. He has slammed his door forward; on its face stands an iron boss with one great spike -> the foe got its shield up ->
// the spike has gone through hide, boards and all: splinters burst inward and the point stands out on its side, a hand from its breast. Anchor: the spike through the shield. Layers: yard -> him -> foe -> shield -> spike -> splinters -> door edge-on -> fingers.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), BM = require('../parts_bm'), Y = require('../parts_x2'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_spiked_boss', { land: [640, 290] }), L = [690, 92], lit = '#ffd8a0'; Z.tavernYard(C, { lamp: [640, 74] });
  const y0 = 376, h = [690, y0 - 2], tip = [832, y0 - 6], F = Y.foe(C, [[1030, 760], [1024, 620], [1000, 480], [960, 350], [932, 280]], 1.2, -1, { L, lit, eyes: 'wide', seed: 6, head: -6, rimW: 4.6, glow: 0.2, shadow: false });
  F.cleaver([1010, 360], [1094, 336], [1074, 214], -100, 1, 1.12);
  const R = W.him(C, { torso: 12, head: 2 }, { at: [138, 566], scale: 1.22, feet: { n: [20, 850], f: [220, 850] } }, { n: { to: [386, 546], len: 1.8, bend: 1 }, f: { to: [362, 392], len: 1.3, bend: 1 } }); F2.noFists(C, R, () => R.draw());
  // the spike, the shield over it (we see a little of its inner side), the burst, then the point again
  Z.bossSpike(C, [484, y0], 66, tip, 27, { part: 'spike' }); BM.bucklerBack(C, [694, 340], 100, 216, 0, { hole: h, R: 38, seed: 5 });
  Z.splitOut(C, h, -2, 44); C.raw(`<defs><clipPath id="sbx"><rect x="${h[0] - 6}" y="0" width="400" height="612"/></clipPath></defs><g clip-path="url(#sbx)">`); Z.bossSpike(C, [484, y0], 66, tip, 27, { part: 'spike' }); C.raw('</g>'); Z.splitOut(C, h, -2, 40, { part: 'front' });
  { const g = [662, 462], ap = [728, 484]; OE.strapGrip(C, g, 84, 1.15); F2.armStrap(C, ap, 106, 27, { part: 'under' }); F.arm([940, 440], [876, 566], [g[0] + 30, g[1] + 8], null); F2.armStrap(C, ap, 106, 27); F.grip(g, 84, 1.05); }
  // the door edge-on
  Z.hisDoor(C, [[398, 18], [548, 50], [548, 632], [398, 664]], { edge: 'l', th: [-34, -6], kn: 'l', lx: 1, sk: 0.9, tally: false }); F2.faceBoss(C, [480, y0], tip);
  OE.overEdge(C, [398, 388], 0, 1.36); OE.overEdge(C, [398, 546], 0, 1.36);
  return C.svg();
};
