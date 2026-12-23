'use strict';
// Still Standing (batch bw-A, 2026-12-22). An orchard the morning after it burned. They shot at him until they had nothing left: broken arrows stand and lie all round him and in his door ->
// he has got both fists on the butt of his mace, its head in the ash, and is pushing himself up off one knee, the door leaned over his back. Anchor: fists on the haft. Drawn with him at the right.
// Layers: sky, trees, ash -> far arrows -> door -> arrows in it -> him -> mace and fists -> near arrows.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), B = require('../parts_bw3'), Z = require('../parts_bw5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_still_standing', { land: [540, 320] }); Z.burntOrchard(C, {});
  for (const [p, a, L, s] of [[[250, 500], -104, 92, 0], [[362, 486], -70, 80, 1], [[452, 508], -112, 90, 0], [[940, 506], -64, 88, 0], [[1000, 530], -100, 104, 1]]) Z.shotArrow(C, p, a, L, { snapped: !!s, w: 5.4 });
  Z.soft(C, 800, 584, 210, 14, 0.6);
  const P = Z.hisDoor(C, [[700, 40], [822, 10], [988, 556], [856, 594]], { edge: 'l', th: [-22, 8], kn: 'r', lx: -1, hits: [[0.7, 0.2, 20], [0.4, 0.36, 18], [0.76, 0.42, 20]] }); for (const [x, y, a, L, s] of [[0.7, 0.2, -14, 110, 1], [0.76, 0.42, 6, 120, 0], [0.42, 0.06, -52, 96, 0]]) Z.shotArrow(C, P(x, y), a, L, { snapped: !!s });
  const o = { at: [728, 420], scale: 0.95, mirror: true, feet: { n: [872, 556], f: [622, 556] } }, R = W.him(C, { torso: 20, head: -10 }, o, { n: { to: [560, 300], len: 1.35, bend: 1, grip: 96 }, f: { to: [556, 350], len: 1.5, bend: 1, grip: 96 } });
  R.shadow(604); R.draw(); const h = [540, 584]; Z.maceStaff(C, [564, 262], h, { w: 15, L: 104, k: 0.95 }); R.top('f', ['hand'], true); R.top('n', ['hand'], true);
  Z.soft(C, h[0], 588, 70, 10, 0.6); Z.crumbs(C, [h[0], 580], -90, 150, 60, 10, { seed: 5, col: '#6c6258' });
  for (const [p, a2, L, s] of [[[330, 582], -120, 130, 1], [[196, 566], -66, 120, 0], [[1050, 588], -112, 126, 0]]) Z.shotArrow(C, p, a2, L, { snapped: !!s }); Z.lyingArrow(C, [380, 596], -8, 110); Z.lyingArrow(C, [640, 602], 172, 90, false); Z.lyingArrow(C, [90, 598], 12, 100, false);
  return C.svg();
};
