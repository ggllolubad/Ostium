'use strict';
// Ink Band. On a rampart walk on a grey day, close to: he has thrown his forearm up, and round it a broad band of wet moving ink stands like a bracer; the foe's axe has gone into it as into tar and is stuck there, strings of ink drawn out from its edge.
// Anchor: the band on the forearm. Layers: walk -> foe, its arm, axe -> him -> band behind, arm, band, ink over the blade.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_ink_band', { land: [600, 300] }); C6.greyWalk(C, {}); const lit = '#eef2f0';
  const F = V.foe(C, [150, 960], 870, 1, { bend: [0, 0, 0, 10, 24], L: [640, 60], lit, eyes: 'wide', seed: 5, head: 8, far: null });
  const R = M.monk(C, { torso: 2, head: 4 }, { at: [984, 770], scale: 2.1, mirror: true, lit: { dx: 9, rim: lit } }, { n: { to: [676, 134], len: 1.16, grip: -18, bend: 1, roll: 0.02, drop: 40 }, f: { to: [820, 700], grip: -60, bend: 1 } });
  const w = R.wr_n, m = R.me_n, P1 = t => M.lerp(m, w, t), a0 = P1(0.24), b0 = P1(0.84), h = 60;
  V.bright(C, 1.06, () => R.draw());
  const mid = M.lerp(a0, b0, 0.5), hd = [mid[0] - 206, mid[1] - 2], bt = [hd[0] - 84, hd[1] + 330], X = C6.bigAxe(C, bt, hd, 168, 1, 25);
  const gr = M.lerp(bt, hd, 0.26); F.arm(F.sh(1), [286, 640], gr, null); F.grip(gr, C6.dg(bt, hd), 1.1);
  // the ink has closed over the edge and lies as a film up the blade
  const x = (u, v) => X(u, v), cr = [M.lerp(a0, b0, 0.86), x(0.72, 1.04), x(0.5, 0.82), x(0.3, 0.7), x(0.14, 0.76), x(-0.02, 0.62), x(-0.2, 0.7), x(-0.36, 0.72), x(-0.56, 0.96), x(-0.5, 1.2), M.lerp(a0, b0, 0.1)], d0 = x(-0.5, 1.02);
  C6.inkGrip(C, a0, b0, h, cr, { drips: [[d0[0] + 2, d0[1], 54, 7], [d0[0] + 30, d0[1] + 2, 26, 6]] });
  for (const [p, q, r0] of [[x(0.3, 0.86), x(0.1, 0.9), 4], [x(-0.12, 0.86), x(-0.34, 0.92), 4.6]]) { const n = M.add(M.lerp(p, q, 0.5), [-7, -1]); C6.L(C, [p, n, q], r0, '#aebcf4', 0.8); C6.L(C, [M.lerp(p, n, 0.4), n], r0 * 0.5, '#ffffff'); }
  C6.inkDrop(C, [d0[0] + 4, d0[1] + 92], 8, 6); C6.inkDrop(C, [d0[0] + 10, d0[1] + 150], 6);
  void f; void INK;
  return C.svg(); };
