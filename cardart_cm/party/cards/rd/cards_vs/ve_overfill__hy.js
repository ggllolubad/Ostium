'use strict';
// Overfill (repair 2026-12-22). A dark cell, close, the only light his own: he has crossed his arms over his breast and grips his shoulders, trying to hold it in ->
// it breaks out through cracks in his forearms and brow -> and runs over his fingers as bright water and fire. Anchor: the crossed arms.
// Layers: cell -> him -> heart light -> far arm -> its cracks -> near arm -> its cracks -> flames, water from his fingers.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_overfill', { land: [540, 380] }), r = PV.rng11(6);
  PV.stoneRoom(C, { floorY: 700, L: [560, 380], R: 520, warm: '#7a5634', cold: '#08090b', bw: 120, bh: 60, seed: 9 }); PV.halo(C, [550, 380], 420, 0.55, '#ffb050');
  const s = 2.25, R = M.monk(C, { torso: 6, head: 20 }, { at: [486, 802], scale: s, legs: {} }, { n: { to: [672, 420], open: true, curl: 0.45, spread: 0.25, bend: 1, len: 1.05, wrist: -16, roll: 0.3 }, f: { to: [372, 440], open: true, curl: 0.45, spread: 0.25, bend: -1, len: 1.1, wrist: 16, roll: 0.3, flip: true } });
  R.draw({ near: false, far: false }); R.heart('gold', 70, 1);
  const lp = (a, b, t, o = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * o]; };
  R.top('f'); M.crack(C, [lp(R.me_f, R.wr_f, 0.2, -6), lp(R.me_f, R.wr_f, 0.55, 8), lp(R.me_f, R.wr_f, 0.95, -6)], 10, 'water', { seed: 4 }); 
  R.top('n'); M.crack(C, [lp(R.me_n, R.wr_n, 0.12, 8), lp(R.me_n, R.wr_n, 0.45, -10), lp(R.me_n, R.wr_n, 0.72, 6), lp(R.me_n, R.wr_n, 1.12, -8)], 14, 'fire', { seed: 7, branch: 5 }); M.crack(C, [lp(R.me_n, R.wr_n, 0.3, 18), lp(R.me_n, R.wr_n, 0.6, 22), lp(R.me_n, R.wr_n, 0.85, 14)], 8, 'fire', { seed: 9 });
  M.crack(C, [R.H([302, 160]), R.H([312, 184]), R.H([304, 206])], 9, 'gold', { seed: 5, branch: 4 }); M.crack(C, [R.H([322, 172]), R.H([332, 192])], 6, 'gold', { seed: 8, branch: 2 }); M.crack(C, [R.H([300, 262]), R.H([306, 282]), R.H([298, 300])], 7, 'gold', { seed: 11 });
  // over his fingers: fire from the one hand, water from the other
  const w = R.wr_n; PV.flames(C, [[8, -26, -66, 96, 20], [36, -20, -76, 136, 25], [62, -6, -60, 110, 22], [-20, -24, -96, 56, 15], [78, 14, -48, 52, 13]].map(([x, y, a, L2, k], i) => ({ b: [w[0] + x, w[1] + y], a, L: L2, w: k, s: i % 2 ? 7 : -7, ph: i })), {});
  const v = R.wr_f; PV.halo(C, [v[0] - 26, v[1] + 50], 120, 0.5, '#6ac0f0'); for (const [x, y, L2, k, sd] of [[-58, 2, 120, 4.4, 3], [-46, 22, 74, 3.2, 5], [-30, 34, 142, 5, 7], [-10, 38, 60, 3, 9], [8, 38, 104, 3.8, 11]]) { A.runTo(C, [[v[0] + x, v[1] + y], [v[0] + x - 3, v[1] + y + L2 * 0.5], [v[0] + x + 2, v[1] + y + L2]], k, k * 0.5, { col: '#5ab4e8', rim: '#1c5078', lite: '#f4fcff', seed: sd, lw: 2, bead: 1.9 }); for (let i = 0; i < 3; i++) PV.bead(C, [v[0] + x + (r() - 0.5) * 8, v[1] + y + L2 + 18 + i * (18 + r() * 16)], 3 + r() * 3, [0, 1], { long: 1.6 }); }
  for (let i = 0; i < 24; i++) PV.fleck(C, [w[0] + 40 + r() * 130, w[1] - 30 - r() * 220], 1.8 + r() * 3, [0.3 - r() * 0.6, -1]);
  return C.svg();
};
