'use strict';
// Bound Fast (batch bw-B2, 2026-12-22). A cart shed in the rain, looked down into. The door has split along its boards; he has it flat on the floor, a knee on it, and binds it: one square lashing is done, and on the second he hauls the two ends apart with all his weight, one in each fist, so that the split closes. The rope goes round the door and nothing else; no loop.
// Anchor: the second lashing over the split. Layers: shed, cart -> him (far arm) -> door, split -> finished lashing -> second lashing, its two ends -> near leg on the boards, near arm, fists over the rope.
const K = require('../r2kit'), V = require('../parts_lvb'), PV = require('../parts_pv'), W = require('../parts_bw'), Z = require('../parts_bw7'), B = require('../parts_bw6'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_bound_with_rope', { land: [600, 410] }), lit = '#e8f0f0'; B.cartShed(C);
  const q = [[330, 304], [236, 546], [1068, 566], [986, 316]]; C.raw('<path d="M230,560L1080,590L1100,620L240,610Z" fill="#000" opacity="0.55" filter="url(#soft)"/>');
  const R = W.him(C, { torso: 42, head: -14 }, { at: [226, 366], scale: 1.13, feet: { n: [330, 488], f: [70, 540] }, lit: { dx: 5, dy: 4, rim: '#a8a498' } }, { n: { to: [452, 446], len: 1.4, bend: 1, grip: 172 }, f: { to: [664, 402], len: 1.5, bend: -1, grip: -8 } });
  R.shadow(620); V.calm(C, () => R.farArm());
  const P = Z.door(C, q, [0, 28], { L: [0, -1], col: '#8a6240', bands: [0.07, 0.93], bw: 0.03 });
  B.splitAlong(C, [P(0.5, 0.2), P(0.54, 0.4), P(0.5, 0.62), P(0.55, 0.8), P(0.53, 0.905)], t => t < 0.42 ? 2.2 : 2.2 + 13 * Math.min(1, (t - 0.42) * 2.6), { seed: 6 });
  const lash = (y, n, m) => { const a = P(0, y), b = P(1, y), a2 = P(0, y + 0.02), s = (a2[0] - a[0]); return B.lashing(C, a, b, [15.5, 0], n, m, { w: 12.5, th: 30 }); };
  // the first, done; the second, being hauled tight
  const L1 = lash(0.745, 5, 4); B.ropeRun(C, [L1.R, [L1.R[0] + 16, L1.R[1] + 12], [L1.R[0] + 36, L1.R[1] + 14]], 12);
  const L2 = lash(0.36, 5, 4), nf = R.wr_n, ff = R.wr_f;
  V.calm(C, () => R.draw({ far: false, near: false })); V.still(C, () => R.top('f', ['upper', 'fore'], true)); V.still(C, () => R.only(['torso', 'head'], true));
  B.ropeRun(C, [L2.L, B.L2(L2.L, nf, 0.5), nf, [nf[0] - 30, nf[1] + 22], [nf[0] - 44, nf[1] + 56]], 12.5); B.ropeRun(C, [L2.R, B.L2(L2.R, ff, 0.5), ff, [ff[0] + 30, ff[1] + 8], [ff[0] + 56, ff[1] + 40]], 12.5);
  V.still(C, () => R.top('f', ['hand'], true)); V.still(C, () => R.top('n', null, true)); F3.soft(C, 356, 540, 66, 8, 0.55); F3.overSkirt(C, R, [[266, 306], [252, 324], [247, 350], [250, 376], [264, 400]], [[264, 640], [560, 640], [560, 200], [266, 200]]); R.top('n', ['hand'], false);
  return C.svg();
};
