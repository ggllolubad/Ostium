'use strict';
// Open Every Vein, "Fleam" (repair 2026-12-21). A slaughterhouse, cold light, hooks and sides of beef. Close on the duelist: the brass-cased fleam huge in his near fist,
// its stub cutter wet -> it has just opened the near foe's forearm from wrist to elbow; the foe behind already clutches its opened neck. Anchor: the fist with the fleam.
// Layers: room, beef, hooks -> second foe -> near foe -> its arm, opened -> him -> fleam -> his fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_open_every_vein', { land: [560, 200] }), L = [560, 118], lit = '#cfe0da'; U.slaughterhouse(C, { L });
  for (const [x, h, m, d, s] of [[330, 330, 1, 0.62, 3], [960, 350, -1, 0.7, 6]]) { U.meatHook(C, [x, 66], 44, 0.8); U.carcass(C, [x - 4 * m, 112], h, m, { dim: d, seed: s }); } for (const x of [430, 716, 1070]) U.meatHook(C, [x, 128 + (x % 50)], 44, 1);
  const F2 = { spine: [[1040, 660], [1032, 540], [1022, 430], [1024, 360], [1046, 292]], k: 0.98, face: -1, head: -14, L, lit, eyes: 'wide', seed: 8, glow: 0.3, near: { sh: [1070, 380], el: [1100, 484], wr: [1010, 352], hand: 'fist' }, nearTop: true }; PV.halo(C, [1030, 300], 230, 0.3, '#c8dcd4'); PV.cloak(C, F2); U.runs(C, [[988, 364, 60, 5], [1006, 374, 116, 7], [1026, 370, 78, 5.5], [1044, 360, 42, 4]]); PV.foeHand(C, [1012, 354], [-0.75, -0.6], 0.96, { type: 'fist', col: '#0c0908', rim: '#b8ccc4', op: 0.9 });
  const F1 = { spine: [[852, 720], [846, 580], [822, 460], [806, 390], [804, 318]], k: 1.16, face: -1, head: 4, L, lit, eyes: 'wide', seed: 4, glow: 0.3, shadow: false }; PV.halo(C, [800, 260], 280, 0.35, '#c8dcd4'); const M = PV.cloak(C, F1);
  // its arm, flung up across it, laid open from the wrist to the elbow
  const sh = [786, 440], el = [660, 494], wr = [596, 336]; PV.sleeve(C, sh, el, wr, 1.22, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 20, lw: 3.4 });
  const p = t => U.L2(el, wr, t); U.rent(C, [[p(0.02)[0] + 8, p(0.02)[1] - 6], [p(0.35)[0] - 6, p(0.35)[1]], [p(0.7)[0] + 6, p(0.7)[1]], [p(1)[0] + 2, p(1)[1] + 6]], 15, [], { seed: 5, lit, flap: 0 }); U.runs(C, [[p(0.78)[0] + 14, p(0.78)[1] + 6, 60, 5], [p(0.5)[0] + 16, p(0.5)[1] + 6, 120, 7], [p(0.24)[0] + 14, p(0.24)[1] + 4, 170, 8], [p(0.1)[0] + 8, p(0.1)[1] + 4, 96, 6]]);
  const o = { at: [70, 772], scale: 2, hide: ['rapier', 'dagger'] }, g0 = [394, 446], a = -26, R = U.fit(C, 'duelist', { torso: 12, head: 0, cape: 6 }, o, { n: g0, f: [-90, 560], aimN: a }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: '#dcece4' });
  const T = U.fleam(C, g0, a, 236, { k: 1.12, sd: -1 }); A.gobs(C, [[T.tip[0] + 20, T.tip[1] - 22, 8, -0.9, 1.7], [T.tip[0] + 6, T.tip[1] - 52, 5, -1.2, 1.6], [T.tip[0] + 44, T.tip[1] - 34, 4, -0.6, 1.4]], { body: '#a01c12', lite: '#ff9a80', deep: '#3a0605' }); U.runs(C, [[T.end[0] - 26, T.end[1] + 20, 54, 7]]); R.top(['hand_n']);
  return C.svg();
};
