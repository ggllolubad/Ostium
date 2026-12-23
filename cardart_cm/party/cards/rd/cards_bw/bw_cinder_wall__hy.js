'use strict';
// Cinder Wall (repair 2026-12-22). A burnt village: his door leans on the end of a wall he has built of cinders, course on course, fire in its seams -> with both gauntlets he sets
// one more glowing cinder on top; it stands to his chest -> beyond it two foes, well apart, are kept off by the heat.
// Anchor: the glowing cinder in his hands. Layers: village -> foes -> wall, door -> him -> cinder -> fingers -> ash.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), GR = require('../parts_grip'), X1 = require('../parts_fix1'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_cinder_wall', { land: [620, 400] }), r = PV.rng11(5), L = [640, 420], lit = '#ffa050';
  W.burntVillage(C, { gy: 462 });
  const F = { L, lit, glow: 0.25, rimW: 4 };
  { const M = Y.foe(C, [[1046, 570], [1050, 508], [1052, 440], [1050, 384], [1048, 338]], 0.7, -1, { ...F, eyes: 'shut', seed: 8, head: -10 }); F3.handUp(C, M, [1026, 398], [982, 446], [980, 392]); }
  { const M = Y.foe(C, [[874, 600], [878, 532], [880, 458], [876, 396], [868, 344]], 0.76, -1, { ...F, eyes: 'wide', seed: 4, head: -6 }); M.sword([842, 410], [790, 456], [780, 392], -100, 106, 10); }
  X1.cinderWall(C, 420, 742, 584, [62, 54, 58, 48, 46], { seed: 7, mid: yt => PV.flames(C, [[590, yt + 12, -88, 40, 13], [640, yt + 14, -98, 30, 10]].map(([x, y, a, L2, w], i) => ({ b: [x, y], a, L: L2, w, s: i % 2 ? 8 : -8, ph: i })), {}) });
  const c = [486, 284], R = W.him(C, { torso: 24, head: -4 }, { at: [196, 350], scale: 0.96, feet: { n: [76, 558], f: [238, 562] } }, { n: { to: [c[0] - 84, c[1] + 4], grip: -80, len: 1.45, bend: 1 }, f: { to: [c[0] + 26, c[1] + 62], grip: 0, len: 1.7, bend: 1 } });
  R.shadow(604); PV.halo(C, c, 140, 0.55, '#ff8a30'); F2.noFists(C, R, () => R.draw()); F3.emberBlock(C, c, 168, 92, 12); GR.overEdge(C, [c[0] - 78, c[1] + 4], 0, 0.92); GR.overEdge(C, [c[0] + 26, c[1] + 40], -90, 0.92);
  // ash and a few cinders on the wind
  for (let i = 0; i < 90; i++) { const x = 380 + r() * 720, y = 40 + r() * 420, z = 1.4 + r() * 3.4, a = r() * 180; C.raw(`<path d="M${f(-z)},0L${f(-z * 0.2)},${f(-z * 0.7)}L${f(z)},${f(-z * 0.1)}L${f(z * 0.3)},${f(z * 0.6)}Z" transform="translate(${f(x)},${f(y)}) rotate(${f(a)})" fill="${r() < 0.6 ? '#a89c90' : '#6a625c'}" opacity="0.75"/>`); }
  for (const [x, y, z] of [[600, 190, 4], [660, 230, 3], [540, 150, 3], [720, 270, 4], [760, 180, 3]]) PV.fleck(C, [x, y], z, [0.4, -1]);
  return C.svg();
};
