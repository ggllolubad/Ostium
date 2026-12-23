'use strict';
// The Long Hunt (redrawn 2026-12-23). A snowfield at the edge of the pines, first light after a night's walking. A trail of footprints and blood comes from far off, down out of the trees, bends across the snow -> and ends here: the foe he has followed lies dead with his bolt in it, its ward gone to splinters round it -> he stands over it, bow lowered, breath in the cold.
// 3D: the trail starts small at the tree line and grows toward us. Layers: snow, pines -> trail -> foe -> him.
const K = require('../r2kit'), T9 = require('../parts_pvt'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_the_long_hunt', { land: [560, 430] }), lit = '#e8ecf4', r = A.rng11(8); A.snowfield(C, { gy: 356, seed: 9, moon: [190, 92], top: '#1c2c4c', low: '#c08c84', glow: '#f0d8d0', pines: 34 });
  const TR = [[930, 372], [980, 392], [1010, 416], [960, 440], [850, 452], [720, 458], [600, 474], [530, 500]]; A.footprints(C, TR.map(p => [p[0], p[1]]), { k: 0.8, per: 4 });
  // blood beside the tracks: a drop here and there far off, more and more of it toward the end
  { const c = A.curve(TR, 60); for (let i = 0; i <= 60; i++) { const t = i / 60, n = t < 0.4 ? (i % 4 === 0 ? 1 : 0) : t < 0.75 ? (i % 2 ? 1 : 0) : 2; for (let j = 0; j < n; j++) { const p = [c[i][0] + (r() - 0.5) * 22, c[i][1] + (r() - 0.5) * 9], z = (1.4 + 3 * t) * (0.7 + r() * 0.8); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(z * 1.5)}" ry="${f(z * 0.7)}" fill="#8c1c14" opacity="0.9"/>`); } } }
  // the foe at the end of it, a hollow in the snow under it
  const p = [358, 524], k = 1.08; C.raw(`<ellipse cx="${p[0]}" cy="${p[1] + 22}" rx="250" ry="38" fill="#3a5074" opacity="0.6" filter="url(#soft2)"/>`); S.pool(C, [p[0] + 20, p[1] + 36], 118, 15, { seed: 6 }); S.deadFoe(C, p, k, { rim: '#c8d4e8', col: '#0c0b0d', shadow: '#24344e', blood: false }); const h = [p[0] + 8, p[1] - 22]; S.shot(C, h, [-0.3, 0.954], { L: 168, out: 122, w: 14, k: 0.9, runs: [[3, 34, 3.2]], vane: ['#fff0cc', '#d8b888'], seed: 5 });
  A.wardPlates(C, [[178, 568, 15], [232, 588, 10], [118, 556, 9], [560, 562, 14], [604, 540, 10], [492, 590, 11], [628, 578, 8], [300, 594, 8]], { seed: 6 });
  // him, on the far side of it, the bow let down in his hand
  { const s = 0.86, o = { at: [838, 356], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: 6, head: 16 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [872, 556], f: [790, 560] } }); for (const x of [872, 790]) C.raw(`<ellipse cx="${x - 10}" cy="572" rx="54" ry="8" fill="#3a5074" opacity="0.8" filter="url(#soft)"/>`); G.bowman(C, F.pose, o, { deg: 40, hold: [872, 316], state: 'loosed', cant: 46, span: 1.15, gn: 1.0, gf: 2.1 }).put(); S.fume(C, [764, 214], 40, { w: 6, lean: -0.8, op: 0.35, col: '#f4f8ff' }); }
  return C.svg();
};
