'use strict';
// Windward Shield (batch bw-B, 2026-12-22). A path a stride wide along a cliff, a blizzard coming flat from the right -> he has turned his back to it with the door slung across his shoulders, one hand holding it by the edge, the other reaching up behind his head to its top: the snow breaks white on the boards and goes past over and under
// -> in the still air before him the duelist stands straight, cloak hanging, hand on the hilt. Anchor: the outer face of the door where the snow breaks. Layers: cliff, far wind -> still air -> duelist -> door edge, him -> snow breaking -> near wind.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_windward_shield', { land: [880, 300] }), lit = '#e8f4ff', r = PV.rng11(6); B.cliffPath(C);
  W.flatSnow(C, [[[[1180, 20], [900, 18], [600, 12], [300, 40], [-60, 80]], 26, 90, 0.6]], { seed: 4 });
  PV.halo(C, [500, 330], 290, 0.42, '#ffe8c4');
  C.raw('<ellipse cx="462" cy="540" rx="120" ry="13" fill="#1c3450" opacity="0.6" filter="url(#soft)"/>');
  const d = BM.duel(C, { torso: 5, head: -6, cape: 2 }, { at: [446, 312], scale: 0.8 }, { n: [500, 330], f: [512, 240], feet: { n: [428, 540], f: [470, 538] } }, { lit: '#ffe8c8', dx: -5 }); d.put();
  const R = W.him(C, { torso: -9, head: 12 }, { at: [742, 344], scale: 0.84, mirror: true, feet: { n: [790, 538], f: [672, 540] }, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [872, 346], len: 1.3, bend: -1, grip: 96 }, f: { to: [888, 156], len: 1.75, bend: -1, grip: 96, maxBend: 100 } });
  R.shadow(584); R.draw();
  const P = X.frontDoor(C, [[894, 84], [1030, 108], [1002, 564], [856, 586]], { th: 28, seed: 6, col: '#7a5638' }); G2.overEdge(C, [861, 158], 0, 1.0); G2.overEdge(C, [841, 352], 0, 1.02);
  B.blastOn(C, P(0.99, 0.01), P(0.99, 0.99), { seed: 5 }); B.blastOn(C, [1026, 112], [900, 90], { seed: 8, n: 2, R: 50 });
  W.flatSnow(C, [[[[1190, 150], [1130, 150], [1080, 124], [1030, 76], [960, 34]], 60, 100, 0.95], [[[1190, 290], [1120, 292], [1050, 280]], 80, 100, 0.95], [[[1190, 430], [1120, 432], [1040, 424]], 70, 90, 0.95], [[[1010, 78], [930, 34], [800, 14], [600, 12], [360, 30], [-60, 90]], 16, 190, 0.95], [[[1190, 540], [1080, 566], [900, 598], [640, 604], [300, 596], [-60, 570]], 26, 150, 0.9], [[[-60, 200], [120, 170], [260, 130], [420, 60]], 60, 60, 0.6]], { seed: 9 });
  return C.svg();
};
