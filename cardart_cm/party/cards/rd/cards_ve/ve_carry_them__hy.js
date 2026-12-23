'use strict';
// Laden Basket. Up a mountain path at dawn: bent under a tall pack basket heaped with everyone's courses, he goes last on his staff; the Duelist and the Billman walk ahead of him, upright and light.
// Anchor: the glowing heap on his back. Layers: peaks, path -> Billman, Duelist -> basket, heap -> him, strap, staff.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), BM = require('../parts_bm'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_carry_them', { land: [250, 250] }), G = V.alpinePath(C, {}), lit = '#ffe0b0'; const y = G.y;
  for (const [x, w] of [[320, 170], [690, 110], [960, 110]]) BM.shade(C, x, y(x) + 6, w);
  // the Billman first, his bill on his shoulder; the Duelist after him, both arms free
  { const b = BM.bill(C, [1062, 330], [812, 60], { side: 1, k: 0.6, hk: 1.4 }), P = BM.man(C, { at: [950, 300], scale: 0.68, pose: { torso: 2, head: -4 }, feet: { n: [908, y(908) - 20], f: [1008, y(1008) - 20] }, bill: b, n: 0.3, f: 0.12, lit, dx: 5, noBill: true, el: { n: 1 } }); P.put(); b.put(); P.over(['fist_f', 'fist_n']); }
  { const D = BM.duel(C, { torso: 1, head: 2, cape: 2 }, { at: [684, 322], scale: 0.7 }, { n: [736, 304], f: [778, 252], feet: { n: [644, y(644) - 18], f: [742, y(742) - 18] } }, { lit }); D.put(); }
  const at = [300, 362], pose = { torso: 27, head: -16 }, B0 = M.monk(C, pose, { at, scale: 0.77, legs: null }, {}).B, hold = B0([297, 352]), R = M.monk(C, pose, { at, scale: 0.77, lit: { rim: '#ffe0a8' }, legs: { n: { a: [226, y(226) - 22] }, f: { a: [380, y(380) - 22] } } }, { n: { to: hold, grip: -96, bend: 1, drop: 36 }, f: { to: [476, 330], grip: -84, bend: 1 } });
  const bk = { x0: 30, x1: 216, y0: 262, y1: 500 }, rim = V.packBasket(C, R.B, 'back', bk), heap = [['void', 0.26, 62, 29], ['lightning', 0.72, 58, 29], ['toxin', 0.1, 14, 32], ['frost', 0.38, 20, 34], ['water', 0.66, 12, 31], ['fire', 0.92, 14, 31]]; const a = R.B([14, 262]), z = R.B([222, 262]), up = (() => { const p = R.B([100, 218]), q = R.B([100, 118]); return [(q[0] - p[0]) / 100, (q[1] - p[1]) / 100]; })(); void rim;
  PV.halo(C, M.lerp(a, z, 0.5), 230, 0.7, '#ffd8a0'); for (const [c, t, h, s] of heap.sort((p, q) => q[2] - p[2])) { const p = M.lerp(a, z, t); V.smallCourse(C, [p[0] + up[0] * h, p[1] + up[1] * h], s, c); }
  V.packBasket(C, R.B, 'front', bk);
  V.bright(C, 1.12, () => R.draw());
  V.packBasket(C, R.B, 'straps');
  // the staff, planted ahead of him
  A.tube(C, [[488, 236], [476, 330], [452, y(452) - 2]], 12, 11, { col: '#8a6438', dark: '#2a180a', lite: '#ffd898', w: 5 });
  V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
