'use strict';
// Windward Shield (batch bw-B, 2026-12-22). A path a stride wide along a cliff, a blizzard coming flat from the right -> he has turned his back to it with the door slung across his shoulders, one hand holding it by the edge, the other reaching up behind his head to its top: the snow breaks white on the boards and goes past over and under
// -> in the still air before him the duelist stands straight, cloak hanging, hand on the hilt. Anchor: the outer face of the door where the snow breaks. Layers: cliff, far wind -> still air -> duelist -> door edge, him -> snow breaking -> near wind.
const K = require('../r2kit'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_windward_shield', { land: [880, 300] }), lit = '#e8f4ff', r = PV.rng11(6); B.cliffPath(C);
  W.flatSnow(C, [[[[1180, 20], [900, 18], [600, 12], [300, 40], [-60, 80]], 26, 90, 0.6]], { seed: 4 });
  PV.halo(C, [500, 330], 290, 0.42, '#ffe8c4');
  C.raw('<ellipse cx="462" cy="540" rx="120" ry="13" fill="#1c3450" opacity="0.6" filter="url(#soft)"/>');
  // the duelist close in under it, shoulders up, the cloak dragged round
  const d = BM.duel(C, { torso: 9, head: 14, cape: 0 }, { at: [540, 332], scale: 0.8 }, { n: [580, 250], f: [586, 236], feet: { n: [516, 540], f: [566, 538] } }, { lit: '#ffe8c8', dx: -5 }); d.put();
  B2.rigged(C, () => B.cloakWrap(C, [556, 170], 290, 66, [590, 250]), { lit: '#ffe8c8', dx: -5, wob: 3 }); d.top(['hand_n']); d.top(['head']);
  // him: back flat to the boards, heels dug in well in front
  const R = W.him(C, { torso: -17, head: 24 }, { at: [752, 356], scale: 0.84, mirror: true, hide: ['bedroll'], feet: { n: [716, 548], f: [648, 540] }, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [846, 304], len: 1.2, bend: -1, grip: 96 }, f: { to: [874, 146], len: 1.75, bend: -1, grip: 96, maxBend: 100 } });
  R.shadow(588); R.farArm();
  const P = X.frontDoor(C, [[872, 78], [1000, 102], [932, 566], [798, 586]], { th: 28, seed: 6, col: '#7a5638' }); R.draw({ far: false, near: false }); R.top('n', ['upper', 'fore'], true);
  G2.overEdge(C, [842, 146], 10, 1.0); G2.overEdge(C, [818, 312], 10, 1.02);
  B.packedDrift(C, P(1, 0), P(1, 1), { seed: 7, w: 62, out: 40, foot: 80 });
  W.flatSnow(C, [[[[1190, 150], [1130, 150], [1080, 124], [1030, 76], [960, 34]], 60, 100, 0.95], [[[1190, 290], [1120, 292], [1050, 280]], 80, 100, 0.95], [[[1190, 430], [1120, 432], [1040, 424]], 70, 90, 0.95], [[[1010, 78], [930, 34], [800, 14], [600, 12], [360, 30], [-60, 90]], 16, 190, 0.95], [[[1190, 540], [1080, 566], [900, 598], [640, 604], [300, 596], [-60, 570]], 26, 150, 0.9], [[[-60, 200], [120, 170], [260, 130], [420, 60]], 60, 60, 0.6]], { seed: 9 });
  return C.svg();
};
