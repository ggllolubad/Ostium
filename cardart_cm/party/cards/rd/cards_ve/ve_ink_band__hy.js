'use strict';
// Ink Band. On a rampart walk on a grey day, close to: he has thrown his forearm up, and round it a broad band of wet moving ink stands like a bracer; the foe's axe has gone into it as into tar and is stuck there, strings of ink drawn out from its edge.
// Anchor: the band on the forearm. Layers: walk -> foe, its arm, axe -> him -> band behind, arm, band, ink over the blade.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_ink_band', { land: [600, 300] }); C6.greyWalk(C, {}); const lit = '#eef2f0';
  const R = M.monk(C, { torso: 2, head: 4 }, { at: [984, 770], scale: 2.1, mirror: true, lit: { dx: 3, rim: '#c8ccc4' } }, { n: { to: [676, 134], len: 1.16, grip: -18, bend: 1, roll: 0.24, drop: 24 }, f: { to: [820, 700], grip: -60, bend: 1 } });
  const w = R.wr_n, m = R.me_n, P1 = t => M.lerp(m, w, t), a0 = P1(0.32), b0 = P1(0.96), h = 47;
  const mid = M.lerp(a0, b0, 0.5), hd = [mid[0] - 212, mid[1] + 20], bt = [hd[0] - 62, hd[1] + 330], gr = M.lerp(bt, hd, 0.24);
  // his near arm goes on before mantle and hood: they lie over its root, the hood's opening stays whole
  const F = V.foe(C, [150, 960], 870, 1, { bend: [0, 0, 0, 10, 24], L: [640, 60], lit, eyes: 'wide', seed: 5, head: 8, far: null, near: { sh: [196, 372], el: [292, 640], wr: M.lerp(gr, [292, 640], 0.3), hand: 'fist', drop: 0 } });
  C6.inked(C, () => V.clipIn(C, 'M-20,-20H1140V660H752V484L725,484L689,390L660,388V660H-20Z', () => R.draw()), { k: 1.06, w: 4 });
  // the axe: it has struck the band edge on and stands in it
  const X = C6.bigAxe(C, bt, hd, 164, 1, 26);
  F.grip(gr, C6.dg(bt, hd), 1.1);
  const Q = C6.FR(a0, C6.dg(a0, b0)), l = M.len(a0, b0), lo = t => Q(l * t, h * 0.9);
  C6.inkMass(C, [[0.98, -0.6], [0.92, -1.16], [0.8, -1.34], [0.68, -1.24], [0.56, -1.3], [0.42, -1.5], [0.28, -1.34], [0.16, -1.2], [0.08, -0.6]].map(([t, y]) => Q(l * t, h * y)));
  C6.inkRing(C, a0, b0, h, { drips: [[...Q(l * 0.06, -h * 0.86), 70, 7], [...Q(l * 0.3, -h * 0.96), 42, 5.6], [...Q(-6, h * 0.2), 48, 6]] });
  { const p = Q(l * 0.06, -h * 0.86); C6.inkDrop(C, [p[0], p[1] + 104], 8, 4); }
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
